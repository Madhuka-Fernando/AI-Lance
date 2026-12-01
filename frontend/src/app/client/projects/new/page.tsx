"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform, type RequiredSkillInput } from "@/context/PlatformContext";
import type { ProficiencyLevel } from "@/types";

const REQUIRED_LEVELS: ProficiencyLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

export default function ClientNewProjectPage() {
  const { currentUser, clients } = useRole();
  const { aiSkills, createProject } = usePlatform();
  const router = useRouter();

  const activeClientId =
    clients.find((c) => c.UserID === currentUser?.UserID)?.UserID ??
    clients[0]?.UserID ??
    0;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<RequiredSkillInput[]>([]);
  const [pickerSkillId, setPickerSkillId] = useState("");
  const [pickerLevel, setPickerLevel] = useState<ProficiencyLevel>("Intermediate");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const availableSkills = aiSkills.filter(
    (skill) => !selectedSkills.some((s) => s.SkillID === skill.SkillID)
  );

  const effectiveSkillId =
    pickerSkillId &&
    availableSkills.some((s) => String(s.SkillID) === pickerSkillId)
      ? pickerSkillId
      : availableSkills[0]
        ? String(availableSkills[0].SkillID)
        : "";

  const handleAddSkill = () => {
    if (!effectiveSkillId) return;
    setSelectedSkills((prev) => [
      ...prev,
      { SkillID: Number(effectiveSkillId), RequiredLevel: pickerLevel },
    ]);
    setPickerSkillId("");
    setErrors((prev) => {
      const next = { ...prev };
      delete next.skills;
      return next;
    });
  };

  const handleRemoveSkill = (skillId: number) => {
    setSelectedSkills((prev) => prev.filter((s) => s.SkillID !== skillId));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) nextErrors.title = "Project title is required.";
    if (description.trim().length < 20) {
      nextErrors.description = "Please provide a description (at least 20 characters).";
    }
    const parsedBudget = Number(budget);
    if (!budget.trim() || Number.isNaN(parsedBudget) || parsedBudget <= 0) {
      nextErrors.budget = "Enter a valid positive budget.";
    }
    if (!deadline) nextErrors.deadline = "Select a target deadline.";
    if (selectedSkills.length === 0) {
      nextErrors.skills = "Add at least one required AI skill.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!activeClientId) {
      setErrors({ skills: "Client account is still loading. Please try again." });
      return;
    }

    try {
      await createProject(
        {
          ClientID: activeClientId,
          Title: title,
          Description: description,
          Budget: parsedBudget,
          Deadline: deadline,
        },
        selectedSkills
      );
      router.push("/client/projects");
    } catch (err) {
      setErrors({
        skills: err instanceof Error ? err.message : "Failed to publish project.",
      });
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
          Post Project
        </h1>
        <p className="mt-1.5 text-[15px] text-[#737373]">
          Publish a new AI project brief with budget, target deadline, and required skills.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-[#e5e5e5] bg-white p-6 sm:p-8 space-y-6"
      >
        <div>
          <label htmlFor="project-title" className="block text-sm font-medium text-black mb-1.5">
            Project Title
          </label>
          <input
            id="project-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Multi-Agent Document Triage Pipeline"
            className={inputClass}
          />
          {errors.title && <p className="mt-1 text-xs text-[#525252]">{errors.title}</p>}
        </div>

        <div>
          <label
            htmlFor="project-description"
            className="block text-sm font-medium text-black mb-1.5"
          >
            Description
          </label>
          <textarea
            id="project-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe project goals, datasets, latency or accuracy targets, and expected deliverables..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#525252]">{errors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="project-budget" className="block text-sm font-medium text-black mb-1.5">
              Budget (USD)
            </label>
            <input
              id="project-budget"
              type="number"
              min={1}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="7500"
              className={`${inputClass} font-mono`}
            />
            {errors.budget && <p className="mt-1 text-xs text-[#525252]">{errors.budget}</p>}
          </div>

          <div>
            <label
              htmlFor="project-deadline"
              className="block text-sm font-medium text-black mb-1.5"
            >
              Deadline
            </label>
            <input
              id="project-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`${inputClass} font-mono`}
            />
            {errors.deadline && (
              <p className="mt-1 text-xs text-[#525252]">{errors.deadline}</p>
            )}
          </div>
        </div>

        <div className="pt-5 border-t border-[#e5e5e5] space-y-3">
          <div>
            <p className="text-sm font-medium text-black">Required Skills</p>
            <p className="text-xs text-[#737373] mt-0.5">
              Attach at least one AI skill and required proficiency level.
            </p>
          </div>

          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedSkills.map((item) => {
                const skill = aiSkills.find((s) => s.SkillID === item.SkillID);
                if (!skill) return null;
                return (
                  <span
                    key={item.SkillID}
                    className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black"
                  >
                    <span>
                      {skill.SkillName} · {item.RequiredLevel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(item.SkillID)}
                      aria-label={`Remove ${skill.SkillName}`}
                      className="inline-flex items-center justify-center h-4 w-4 rounded-full text-[#525252] hover:text-black cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {availableSkills.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px_auto] gap-3">
              <select
                aria-label="Select required AI skill"
                value={effectiveSkillId}
                onChange={(e) => setPickerSkillId(e.target.value)}
                className={inputClass}
              >
                {availableSkills.map((skill) => (
                  <option key={skill.SkillID} value={skill.SkillID}>
                    {skill.SkillName} — {skill.DomainCategory}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select required proficiency level"
                value={pickerLevel}
                onChange={(e) => setPickerLevel(e.target.value as ProficiencyLevel)}
                className={inputClass}
              >
                {REQUIRED_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Add Skill</span>
              </button>
            </div>
          )}

          {errors.skills && <p className="text-xs text-[#525252]">{errors.skills}</p>}
        </div>

        <div className="pt-4 border-t border-[#e5e5e5] flex items-center justify-end gap-3">
          <Link
            href="/client/projects"
            className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
          >
            Publish Project
          </button>
        </div>
      </form>
    </section>
  );
}
