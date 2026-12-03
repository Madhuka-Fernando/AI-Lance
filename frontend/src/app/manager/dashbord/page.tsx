"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import type { DomainCategory, ProjectStatus } from "@/types";

type DomainFilter = "All" | DomainCategory;
type StatusFilter = "All" | "Open" | "In Progress" | "Completed";
type ReportTab = "payments" | "freelancers" | "talent";

const DOMAIN_CATEGORIES: DomainCategory[] = [
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Generative AI",
  "Data Analytics",
];

const DOMAIN_FILTERS: DomainFilter[] = ["All", ...DOMAIN_CATEGORIES];
const STATUS_FILTERS: StatusFilter[] = ["All", "Open", "In Progress", "Completed"];

interface AnalyticsSummaryResponse {
  kpis: {
    totalGrossRevenue: number;
    totalPlatformFees: number;
    projectCounts: {
      total: number;
      open: number;
      inProgress: number;
      completed: number;
      cancelled: number;
    };
    totalFreelancers: number;
    totalClients: number;
    avgPlatformRating: number;
  };
  domainRevenue: Array<{
    DomainCategory: DomainCategory;
    ProjectCount: number;
    GrossRevenue: number;
    PlatformFeeRevenue: number;
  }>;
  projectPayments: Array<{
    ProjectID: number;
    ProjectTitle: string;
    OrganizationName: string;
    FreelancerName: string | null;
    ProjectStatus: ProjectStatus;
    AssignmentStatus: string | null;
    AgreedAmount: number;
    TotalPaid: number;
    TotalPlatformFee: number;
    RemainingBalance: number;
  }>;
  freelancerPerformance: Array<{
    FreelancerID: number;
    FullName: string;
    Email: string;
    HourlyRate: number;
    AvailabilityStatus: string;
    TotalAssignments: number;
    CompletedAssignments: number;
    TotalEarned: number;
    AvgRating: number;
  }>;
}

interface FreelancerBySkillRow {
  FreelancerID: number;
  FullName: string;
  Email: string;
  SkillName: string;
  DomainCategory: DomainCategory;
  ProficiencyLevel: string;
  HourlyRate: number;
  ExperienceYears: number;
  AvgRating: number;
}

function escapeCsvCell(value: string | number) {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function projectStatusClasses(status: ProjectStatus) {
  if (status === "Completed") return "bg-black text-white border-black";
  if (status === "In Progress") return "bg-[#fafafa] text-black border-[#d4d4d4]";
  return "bg-white text-[#525252] border-[#e5e5e5]";
}

export default function ManagerDashboardPage() {
  const [summary, setSummary] = useState<AnalyticsSummaryResponse | null>(null);
  const [skillMatches, setSkillMatches] = useState<FreelancerBySkillRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [domainFilter, setDomainFilter] = useState<DomainFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [skillQuery, setSkillQuery] = useState("");
  const [activeTab, setActiveTab] = useState<ReportTab>("payments");

  const loadSummary = useCallback(async () => {
    try {
      const data = await api.get<AnalyticsSummaryResponse>("/analytics/summary");
      setSummary(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load analytics summary."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadFreelancersBySkill = useCallback(
    async (domain: DomainFilter, query: string) => {
      const params = new URLSearchParams();
      if (domain !== "All") params.set("domainCategory", domain);
      if (query.trim()) params.set("skillName", query.trim());
      const qs = params.toString() ? `?${params.toString()}` : "";

      try {
        const rows = await api.get<FreelancerBySkillRow[]>(
          `/analytics/freelancers-by-skill${qs}`
        );
        setSkillMatches(rows);
      } catch {
        setSkillMatches([]);
      }
    },
    []
  );

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadFreelancersBySkill(domainFilter, skillQuery);
  }, [domainFilter, skillQuery, loadFreelancersBySkill]);

  const filteredProjectPayments = useMemo(() => {
    if (!summary) return [];
    const query = skillQuery.trim().toLowerCase();
    return summary.projectPayments.filter((row) => {
      if (statusFilter !== "All" && row.ProjectStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        row.ProjectTitle.toLowerCase().includes(query) ||
        row.OrganizationName.toLowerCase().includes(query) ||
        (row.FreelancerName ?? "").toLowerCase().includes(query)
      );
    });
  }, [summary, statusFilter, skillQuery]);

  const domainBreakdown = useMemo(() => {
    const map = new Map(
      (summary?.domainRevenue ?? []).map((row) => [row.DomainCategory, row])
    );

    const rows = DOMAIN_CATEGORIES.filter(
      (domain) => domainFilter === "All" || domain === domainFilter
    ).map((domain) => {
      const entry = map.get(domain);
      return {
        domain,
        projectCount: Number(entry?.ProjectCount ?? 0),
        revenue: Number(entry?.GrossRevenue ?? 0),
      };
    });

    const maxRevenue = Math.max(...rows.map((r) => r.revenue), 0);
    const maxCount = Math.max(...rows.map((r) => r.projectCount), 1);

    return rows.map((row) => ({
      ...row,
      widthPercent:
        maxRevenue > 0
          ? Math.round((row.revenue / maxRevenue) * 100)
          : Math.round((row.projectCount / maxCount) * 100),
    }));
  }, [summary, domainFilter]);

  const handleExportCsv = () => {
    if (!summary) return;
    let headers: string[];
    let rows: Array<Array<string | number>>;
    let filename: string;

    if (activeTab === "payments") {
      headers = [
        "Project Title",
        "Client Organization",
        "Assigned Freelancer",
        "Agreed Amount (USD)",
        "Total Paid (USD)",
        "Platform Fee (USD)",
        "Status",
      ];
      rows = filteredProjectPayments.map((row) => [
        row.ProjectTitle,
        row.OrganizationName,
        row.FreelancerName ?? "Unassigned",
        row.AgreedAmount,
        row.TotalPaid,
        row.TotalPlatformFee,
        row.ProjectStatus,
      ]);
      filename = "project-payments-report.csv";
    } else if (activeTab === "freelancers") {
      headers = [
        "Freelancer Name",
        "Hourly Rate (USD)",
        "Total Assignments",
        "Completed Projects",
        "Total Earned (USD)",
        "Average Rating",
      ];
      rows = summary.freelancerPerformance.map((row) => [
        row.FullName,
        row.HourlyRate,
        row.TotalAssignments,
        row.CompletedAssignments,
        row.TotalEarned,
        Number(row.AvgRating) > 0 ? `${Number(row.AvgRating).toFixed(1)} / 5` : "No reviews",
      ]);
      filename = "freelancer-performance-report.csv";
    } else {
      headers = [
        "Freelancer Name",
        "Skill",
        "Domain",
        "Proficiency",
        "Hourly Rate (USD)",
        "Average Rating",
      ];
      rows = skillMatches.map((row) => [
        row.FullName,
        row.SkillName,
        row.DomainCategory,
        row.ProficiencyLevel,
        row.HourlyRate,
        Number(row.AvgRating) > 0 ? `${Number(row.AvgRating).toFixed(1)} / 5` : "No reviews",
      ]);
      filename = "available-talent-by-skill.csv";
    }

    const csvContent = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((r) => r.map(escapeCsvCell).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <section className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-sm font-mono text-[#737373]">Loading live analytics...</p>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="rounded-lg border border-[#d4d4d4] bg-[#fafafa] p-6 space-y-3">
          <p className="text-sm font-medium text-black">Unable to load analytics</p>
          <p className="text-sm text-[#525252]">{error ?? "Unknown error."}</p>
          <button
            type="button"
            onClick={loadSummary}
            className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  const { kpis, freelancerPerformance } = summary;

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#e5e5e5]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            Analytics &amp; Reports
          </h1>
          <p className="mt-1.5 text-[15px] text-[#737373]">
            Monitor marketplace revenue, AI domain demand, and freelancer delivery metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by AI domain">
          {DOMAIN_FILTERS.map((domain) => {
            const active = domainFilter === domain;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setDomainFilter(domain)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-black text-white border border-black"
                    : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
                }`}
              >
                {domain}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by project status">
            <span className="text-xs text-[#737373] mr-1">Status:</span>
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-black text-white border border-black"
                      : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737373]" />
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Search projects or talent by skill..."
              aria-label="Search available talent by skill"
              className="w-full h-9 pl-9 pr-9 rounded-full bg-[#fafafa] border border-[#e5e5e5] text-sm text-black placeholder:text-[#737373] focus:outline-none focus-visible:outline-none focus:border-black focus:bg-white transition-colors"
            />
            {skillQuery && (
              <button
                type="button"
                onClick={() => setSkillQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-5 w-5 rounded-full text-[#737373] hover:text-black cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Total Revenue (Gross)</p>
          <p className="mt-2 font-mono text-2xl font-medium text-black">
            ${kpis.totalGrossRevenue.toLocaleString()}
          </p>
          <p className="mt-1.5 text-xs text-[#737373]">Completed payments</p>
        </div>

        <div className="rounded-lg bg-[#171717] text-white p-5">
          <p className="text-xs text-white/70">Platform Fees Earned</p>
          <p className="mt-2 font-mono text-2xl font-medium text-white">
            ${kpis.totalPlatformFees.toLocaleString()}
          </p>
          <p className="mt-1.5 text-xs text-white/70">10% marketplace fee</p>
        </div>

        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Projects Overview</p>
          <p className="mt-2 font-mono text-2xl font-medium text-black">
            {kpis.projectCounts.total}
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#737373]">
            {kpis.projectCounts.open} Open · {kpis.projectCounts.inProgress} Active ·{" "}
            {kpis.projectCounts.completed} Done
          </p>
        </div>

        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Marketplace Talent</p>
          <p className="mt-2 font-mono text-2xl font-medium text-black">
            {kpis.totalFreelancers + kpis.totalClients}
          </p>
          <p className="mt-1.5 text-xs text-[#737373]">
            {kpis.totalFreelancers} Freelancers · {kpis.totalClients} Clients ·{" "}
            <span className="font-mono text-black">
              {kpis.avgPlatformRating > 0
                ? `${kpis.avgPlatformRating.toFixed(1)} / 5`
                : "No ratings"}
            </span>
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#e5e5e5]">
          <div>
            <h2 className="text-lg font-semibold text-black">AI Domain Breakdown</h2>
            <p className="text-sm text-[#737373]">
              Completed gross revenue and project volume across technical categories.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {domainBreakdown.map((item) => (
            <div key={item.domain} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-black">{item.domain}</span>
                <span className="font-mono text-xs text-[#525252]">
                  {item.projectCount} {item.projectCount === 1 ? "project" : "projects"} · $
                  {item.revenue.toLocaleString()}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#fafafa] border border-[#e5e5e5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-black transition-all duration-300"
                  style={{ width: `${item.widthPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report tables">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "payments"}
            onClick={() => setActiveTab("payments")}
            className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "payments"
                ? "bg-black text-white border border-black"
                : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
            }`}
          >
            Project Payments ({filteredProjectPayments.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "freelancers"}
            onClick={() => setActiveTab("freelancers")}
            className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "freelancers"
                ? "bg-black text-white border border-black"
                : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
            }`}
          >
            Freelancer Performance ({freelancerPerformance.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "talent"}
            onClick={() => setActiveTab("talent")}
            className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "talent"
                ? "bg-black text-white border border-black"
                : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
            }`}
          >
            Available Talent by Skill ({skillMatches.length})
          </button>
        </div>

        {activeTab === "payments" && (
          <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                  <th className="py-3 px-4 font-medium">Project Title</th>
                  <th className="py-3 px-4 font-medium">Client Organization</th>
                  <th className="py-3 px-4 font-medium">Assigned Freelancer</th>
                  <th className="py-3 px-4 font-medium">Agreed Amount</th>
                  <th className="py-3 px-4 font-medium">Total Paid</th>
                  <th className="py-3 px-4 font-medium">Platform Fee</th>
                  <th className="py-3 px-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] text-sm">
                {filteredProjectPayments.map((row) => (
                  <tr key={row.ProjectID} className="bg-white">
                    <td className="py-3.5 px-4 font-medium text-black">
                      {row.ProjectTitle}
                    </td>
                    <td className="py-3.5 px-4 text-[#525252]">{row.OrganizationName}</td>
                    <td className="py-3.5 px-4 text-[#525252]">
                      {row.FreelancerName ?? "Unassigned"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      ${Number(row.AgreedAmount).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      ${Number(row.TotalPaid).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#525252]">
                      ${Number(row.TotalPlatformFee).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${projectStatusClasses(
                          row.ProjectStatus
                        )}`}
                      >
                        {row.ProjectStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "freelancers" && (
          <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                  <th className="py-3 px-4 font-medium">Freelancer Name</th>
                  <th className="py-3 px-4 font-medium">Hourly Rate</th>
                  <th className="py-3 px-4 font-medium">Total Assignments</th>
                  <th className="py-3 px-4 font-medium">Completed Projects</th>
                  <th className="py-3 px-4 font-medium">Total Earned</th>
                  <th className="py-3 px-4 font-medium text-right">Average Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] text-sm">
                {freelancerPerformance.map((row) => (
                  <tr key={row.FreelancerID} className="bg-white">
                    <td className="py-3.5 px-4 font-medium text-black">
                      {row.FullName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#525252]">
                      ${Number(row.HourlyRate).toLocaleString()}/hr
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      {row.TotalAssignments}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      {row.CompletedAssignments}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      ${Number(row.TotalEarned).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-right text-black whitespace-nowrap">
                      {Number(row.AvgRating) > 0
                        ? `${Number(row.AvgRating).toFixed(1)} / 5`
                        : "No reviews"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "talent" && (
          skillMatches.length === 0 ? (
            <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center">
              <p className="text-sm font-medium text-black">
                No available freelancers match the current domain or skill filter.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                    <th className="py-3 px-4 font-medium">Freelancer Name</th>
                    <th className="py-3 px-4 font-medium">Skill</th>
                    <th className="py-3 px-4 font-medium">Domain</th>
                    <th className="py-3 px-4 font-medium">Proficiency</th>
                    <th className="py-3 px-4 font-medium">Hourly Rate</th>
                    <th className="py-3 px-4 font-medium text-right">Average Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5] text-sm">
                  {skillMatches.map((row) => (
                    <tr key={`${row.FreelancerID}-${row.SkillName}`} className="bg-white">
                      <td className="py-3.5 px-4 font-medium text-black">
                        {row.FullName}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black">
                          {row.SkillName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#525252]">
                        {row.DomainCategory}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#525252]">
                        {row.ProficiencyLevel}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-black">
                        ${Number(row.HourlyRate).toLocaleString()}/hr
                      </td>
                      <td className="py-3.5 px-4 font-mono text-right text-black whitespace-nowrap">
                        {Number(row.AvgRating) > 0
                          ? `${Number(row.AvgRating).toFixed(1)} / 5`
                          : "No reviews"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </section>
  );
}