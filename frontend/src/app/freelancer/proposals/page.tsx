"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { ProposalStatus } from "@/types";

type StatusFilter = "All" | "Pending" | "Accepted" | "Rejected";

const STATUS_FILTERS: StatusFilter[] = ["All", "Pending", "Accepted", "Rejected"];

function statusPillClasses(status: ProposalStatus) {
  if (status === "Accepted") {
    return "bg-black text-white border-black";
  }
  if (status === "Pending") {
    return "bg-[#fafafa] text-black border-[#e5e5e5]";
  }
  return "bg-white text-[#737373] border-[#d4d4d4]";
}

export default function FreelancerProposalsPage() {
  const { currentUser, freelancers } = useRole();
  const { proposals, projects } = usePlatform();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const activeFreelancerId =
    freelancers.find((f) => f.UserID === currentUser?.UserID)?.UserID ??
    freelancers[0]?.UserID ??
    0;

  const myProposals = useMemo(
    () => proposals.filter((p) => p.FreelancerID === activeFreelancerId),
    [proposals, activeFreelancerId]
  );

  const filteredProposals = useMemo(() => {
    if (statusFilter === "All") return myProposals;
    return myProposals.filter((p) => p.ProposalStatus === statusFilter);
  }, [myProposals, statusFilter]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#e5e5e5]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            My Proposals
          </h1>
          <p className="mt-1.5 text-[15px] text-[#737373]">
            Track your submitted bids, delivery timelines, and client decisions.
          </p>
        </div>

        <Link
          href="/freelancer/projects"
          className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors shrink-0"
        >
          <span>Browse Projects</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter proposals by status">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter;
          const count =
            filter === "All"
              ? myProposals.length
              : myProposals.filter((p) => p.ProposalStatus === filter).length;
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

      {filteredProposals.length === 0 ? (
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center space-y-3">
          <p className="text-sm font-medium text-black">
            {myProposals.length === 0
              ? "You haven't submitted any proposals yet."
              : `No ${statusFilter.toLowerCase()} proposals found.`}
          </p>
          <p className="text-sm text-[#737373]">
            Explore open AI projects to submit your next bid.
          </p>
          <div className="pt-2">
            <Link
              href="/freelancer/projects"
              className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors"
            >
              <span>Browse Open Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                <th className="py-3 px-4 font-medium">Project Title</th>
                <th className="py-3 px-4 font-medium">Bid Amount</th>
                <th className="py-3 px-4 font-medium">Estimated Days</th>
                <th className="py-3 px-4 font-medium">Submitted Date</th>
                <th className="py-3 px-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5] text-sm">
              {filteredProposals.map((proposal) => {
                const project = projects.find(
                  (p) => p.ProjectID === proposal.ProjectID
                );
                return (
                  <tr key={proposal.ProposalID} className="bg-white">
                    <td className="py-3.5 px-4 font-medium text-black">
                      {project?.Title ?? `Project #${proposal.ProjectID}`}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-black">
                      ${proposal.BidAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#525252]">
                      {proposal.EstimatedDays} days
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#525252]">
                      {proposal.SubmittedDate}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${statusPillClasses(
                          proposal.ProposalStatus
                        )}`}
                      >
                        {proposal.ProposalStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}