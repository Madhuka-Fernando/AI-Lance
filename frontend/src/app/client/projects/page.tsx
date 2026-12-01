"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { ProjectStatus, ProposalStatus } from "@/types";

type StatusFilter = "All" | "Open" | "In Progress" | "Completed";

const STATUS_FILTERS: StatusFilter[] = ["All", "Open", "In Progress", "Completed"];

function projectStatusClasses(status: ProjectStatus) {
  if (status === "Completed") return "bg-black text-white border-black";
  if (status === "In Progress") return "bg-[#fafafa] text-black border-[#d4d4d4]";
  return "bg-white text-[#525252] border-[#e5e5e5]";
}

function proposalStatusClasses(status: ProposalStatus) {
  if (status === "Accepted") return "bg-black text-white border-black";
  if (status === "Pending") return "bg-[#fafafa] text-black border-[#e5e5e5]";
  return "bg-white text-[#737373] border-[#d4d4d4]";
}

export default function ClientProjectsPage() {
  const { currentUser, clients, users } = useRole();
  const { projects, projectSkills, aiSkills, proposals, acceptProposal } = usePlatform();

  const activeClientId =
    clients.find((c) => c.UserID === currentUser?.UserID)?.UserID ??
    clients[0]?.UserID ??
    0;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [expandedProjectId, setExpandedProjectId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAcceptProposal = async (proposalId: number) => {
    setActionError(null);
    try {
      await acceptProposal(proposalId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to accept proposal."
      );
    }
  };

  const myProjects = useMemo(
    () => projects.filter((p) => p.ClientID === activeClientId),
    [projects, activeClientId]
  );

  const filteredProjects = useMemo(() => {
    if (statusFilter === "All") return myProjects;
    return myProjects.filter((p) => p.ProjectStatus === statusFilter);
  }, [myProjects, statusFilter]);

  const toggleProposals = (projectId: number) => {
    setExpandedProjectId((prev) => (prev === projectId ? null : projectId));
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#e5e5e5]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            My Projects
          </h1>
          <p className="mt-1.5 text-[15px] text-[#737373]">
            Manage your posted AI projects, review incoming proposals, and assign engineers.
          </p>
        </div>

        <Link
          href="/client/projects/new"
          className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Post Project</span>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by status">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter;
          const count =
            filter === "All"
              ? myProjects.length
              : myProjects.filter((p) => p.ProjectStatus === filter).length;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-black text-white border border-black"
                  : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
              }`}
            >
              {filter} ({count})
            </button>
          );
        })}
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center space-y-3">
          <p className="text-sm font-medium text-black">
            {myProjects.length === 0
              ? "You haven't posted any projects yet."
              : `No ${statusFilter.toLowerCase()} projects found.`}
          </p>
          <p className="text-sm text-[#737373]">
            Create a project brief to receive proposals from vetted AI engineers.
          </p>
          <div className="pt-2">
            <Link
              href="/client/projects/new"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Post Project</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((project) => {
            const reqSkills = projectSkills
              .filter((ps) => ps.ProjectID === project.ProjectID)
              .map((ps) => ({
                skill: aiSkills.find((s) => s.SkillID === ps.SkillID),
                level: ps.RequiredLevel,
              }))
              .filter((item) => Boolean(item.skill));

            const projectProposals = proposals.filter(
              (p) => p.ProjectID === project.ProjectID
            );
            const isExpanded = expandedProjectId === project.ProjectID;

            return (
              <article
                key={project.ProjectID}
                className="rounded-lg border border-[#e5e5e5] bg-white overflow-hidden"
              >
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-black">
                          {project.Title}
                        </h2>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${projectStatusClasses(
                            project.ProjectStatus
                          )}`}
                        >
                          {project.ProjectStatus}
                        </span>
                      </div>
                      <p className="text-sm text-[#525252] leading-relaxed">
                        {project.Description}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="font-mono text-base font-medium text-black">
                        ${project.Budget.toLocaleString()}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs font-mono text-[#737373] mt-0.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Due {project.Deadline}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e5e5e5]">
                    <div className="flex flex-wrap gap-1.5">
                      {reqSkills.map(({ skill, level }) =>
                        skill ? (
                          <span
                            key={skill.SkillID}
                            className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black"
                          >
                            {skill.SkillName} · {level}
                          </span>
                        ) : null
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleProposals(project.ProjectID)}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer shrink-0"
                    >
                      <span>
                        View Proposals ({projectProposals.length})
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#e5e5e5] bg-[#fafafa] p-6 space-y-3">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
                      Proposals ({projectProposals.length})
                    </p>
                    {actionError && (
                      <p
                        role="alert"
                        className="text-xs text-black bg-white border border-[#d4d4d4] rounded-md px-3 py-2"
                      >
                        {actionError}
                      </p>
                    )}

                    {projectProposals.length === 0 ? (
                      <p className="text-sm text-[#737373]">
                        No proposals submitted for this project yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {projectProposals.map((proposal) => {
                          const freelancerUser = users.find(
                            (u) => u.UserID === proposal.FreelancerID
                          );
                          const canAccept =
                            project.ProjectStatus === "Open" &&
                            proposal.ProposalStatus === "Pending";

                          return (
                            <div
                              key={proposal.ProposalID}
                              className="rounded-lg border border-[#e5e5e5] bg-white p-4 space-y-3"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-black">
                                      {freelancerUser?.FullName ??
                                        `Freelancer #${proposal.FreelancerID}`}
                                    </p>
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${proposalStatusClasses(
                                        proposal.ProposalStatus
                                      )}`}
                                    >
                                      {proposal.ProposalStatus}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs font-mono text-[#737373]">
                                    Bid ${proposal.BidAmount.toLocaleString()} ·{" "}
                                    {proposal.EstimatedDays} days · Submitted{" "}
                                    {proposal.SubmittedDate}
                                  </p>
                                </div>

                                {canAccept && (
                                  <button
                                    type="button"
                                    onClick={() => handleAcceptProposal(proposal.ProposalID)}
                                    className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer shrink-0"
                                  >
                                    Accept &amp; Assign
                                  </button>
                                )}
                              </div>

                              <p className="text-sm text-[#525252] leading-relaxed">
                                {proposal.CoverLetter}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
