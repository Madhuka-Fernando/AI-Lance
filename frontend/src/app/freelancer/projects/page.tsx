"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Calendar, Search, X } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { DomainCategory, Project } from "@/types";

const DOMAIN_FILTERS: Array<"All" | DomainCategory> = [
  "All",
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Generative AI",
  "Data Analytics",
];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

export default function FreelancerProjectsPage() {
  const { currentUser, freelancers, clients } = useRole();
  const { projects, projectSkills, aiSkills, proposals, submitProposal } = usePlatform();

  const activeFreelancerId =
    freelancers.find((f) => f.UserID === currentUser?.UserID)?.UserID ??
    freelancers[0]?.UserID ??
    0;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<"All" | DomainCategory>("All");

  // Modal state
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);

  const openProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projects
      .filter((p) => p.ProjectStatus === "Open")
      .filter((project) => {
        const reqSkillRows = projectSkills.filter((ps) => ps.ProjectID === project.ProjectID);
        const reqSkills = reqSkillRows
          .map((row) => aiSkills.find((s) => s.SkillID === row.SkillID))
          .filter((s): s is NonNullable<typeof s> => Boolean(s));

        const matchesDomain =
          selectedDomain === "All" ||
          reqSkills.some((skill) => skill.DomainCategory === selectedDomain);

        if (!matchesDomain) return false;
        if (!query) return true;

        const inText =
          project.Title.toLowerCase().includes(query) ||
          project.Description.toLowerCase().includes(query) ||
          reqSkills.some(
            (s) =>
              s.SkillName.toLowerCase().includes(query) ||
              s.DomainCategory.toLowerCase().includes(query)
          );

        return inText;
      });
  }, [projects, projectSkills, aiSkills, searchQuery, selectedDomain]);

  const hasSubmitted = (projectId: number) =>
    proposals.some(
      (p) => p.ProjectID === projectId && p.FreelancerID === activeFreelancerId
    );

  const openProposalModal = (project: Project) => {
    setActiveProject(project);
    setBidAmount(String(project.Budget));
    setEstimatedDays("21");
    setCoverLetter("");
    setModalError(null);
  };

  const closeProposalModal = () => {
    setActiveProject(null);
    setModalError(null);
  };

  const handleSubmitProposal = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeProject || !activeFreelancerId) return;

    const bid = Number(bidAmount);
    const days = Number(estimatedDays);

    if (!bidAmount.trim() || Number.isNaN(bid) || bid <= 0) {
      setModalError("Enter a valid positive bid amount.");
      return;
    }
    if (!estimatedDays.trim() || Number.isNaN(days) || days <= 0) {
      setModalError("Enter a valid positive number of estimated days.");
      return;
    }
    if (coverLetter.trim().length < 15) {
      setModalError("Please write a brief cover letter (at least 15 characters).");
      return;
    }

    try {
      await submitProposal({
        ProjectID: activeProject.ProjectID,
        FreelancerID: activeFreelancerId,
        BidAmount: bid,
        EstimatedDays: days,
        CoverLetter: coverLetter,
      });
      closeProposalModal();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Failed to submit proposal."
      );
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="pb-6 border-b border-[#e5e5e5]">
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
          Browse Projects
        </h1>
        <p className="mt-1.5 text-[15px] text-[#737373]">
          Discover open AI engineering briefs and submit proposals directly to client teams.
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737373]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, keyword, domain, or skill..."
            aria-label="Filter open projects"
            className="w-full h-9 pl-9 pr-9 rounded-full bg-[#fafafa] border border-[#e5e5e5] text-sm text-black placeholder:text-[#737373] focus:outline-none focus-visible:outline-none focus:border-black focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-5 w-5 rounded-full text-[#737373] hover:text-black cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by AI domain">
          {DOMAIN_FILTERS.map((domain) => {
            const active = selectedDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                onClick={() => setSelectedDomain(domain)}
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
      </div>

      {openProjects.length === 0 ? (
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center">
          <p className="text-sm font-medium text-black">No open projects match your filters.</p>
          <p className="mt-1 text-sm text-[#737373]">
            Try clearing your search query or switching to All domains.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {openProjects.map((project) => {
            const client = clients.find((c) => c.UserID === project.ClientID);
            const required = projectSkills
              .filter((ps) => ps.ProjectID === project.ProjectID)
              .map((ps) => ({
                skill: aiSkills.find((s) => s.SkillID === ps.SkillID),
                level: ps.RequiredLevel,
              }))
              .filter((item) => Boolean(item.skill));
            const submitted = hasSubmitted(project.ProjectID);

            return (
              <article
                key={project.ProjectID}
                className="rounded-lg border border-[#e5e5e5] bg-white p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#737373]">
                        {client?.OrganizationName ?? "Client Organization"}
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-black leading-snug">
                        {project.Title}
                      </h2>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-medium text-black">
                      ${project.Budget.toLocaleString()}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#525252]">
                    {project.Description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {required.map(({ skill, level }) =>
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
                </div>

                <div className="pt-4 border-t border-[#e5e5e5] flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#737373]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Due {project.Deadline}</span>
                  </div>

                  {submitted ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-[#fafafa] text-[#a3a3a3] border border-[#e5e5e5] text-sm font-medium cursor-not-allowed"
                    >
                      Proposal Submitted
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openProposalModal(project)}
                      className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
                    >
                      Submit Proposal
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-modal-title"
        >
          <div className="w-full max-w-lg rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e5e5e5]">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
                  Submit Proposal
                </p>
                <h2
                  id="proposal-modal-title"
                  className="mt-1 text-lg font-semibold text-black"
                >
                  {activeProject.Title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeProposalModal}
                aria-label="Close modal"
                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[#e5e5e5] bg-white text-[#525252] hover:text-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitProposal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="proposal-bid"
                    className="block text-sm font-medium text-black mb-1.5"
                  >
                    Bid Amount (USD)
                  </label>
                  <input
                    id="proposal-bid"
                    type="number"
                    min={1}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="proposal-days"
                    className="block text-sm font-medium text-black mb-1.5"
                  >
                    Estimated Days
                  </label>
                  <input
                    id="proposal-days"
                    type="number"
                    min={1}
                    value={estimatedDays}
                    onChange={(e) => setEstimatedDays(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="proposal-cover"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Cover Letter
                </label>
                <textarea
                  id="proposal-cover"
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Outline your technical approach, relevant experience, and delivery milestones..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
                />
              </div>

              {modalError && (
                <p
                  role="alert"
                  className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
                >
                  {modalError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeProposalModal}
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}