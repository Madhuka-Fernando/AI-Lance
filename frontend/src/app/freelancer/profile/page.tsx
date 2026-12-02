"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { Freelancer, ProficiencyLevel } from "@/types";

const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

interface ProfileEditorProps {
  freelancer: Freelancer;
  fullName: string;
  onSave: (patch: Partial<Omit<Freelancer, "UserID">>) => Promise<void>;
}

function ProfileDetailsForm({ freelancer, fullName, onSave }: ProfileEditorProps) {
  const [bio, setBio] = useState(freelancer.Bio);
  const [hourlyRate, setHourlyRate] = useState(String(freelancer.HourlyRate));
  const [experienceYears, setExperienceYears] = useState(
    String(freelancer.ExperienceYears)
  );
  const [portfolioURL, setPortfolioURL] = useState(freelancer.PortfolioURL);
  const [availabilityStatus, setAvailabilityStatus] = useState<"Available" | "Busy">(
    freelancer.AvailabilityStatus === "Busy" ? "Busy" : "Available"
  );
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMessage(false);

    const rate = Number(hourlyRate);
    const years = Number(experienceYears);

    if (!bio.trim()) {
      setError("Bio is required.");
      return;
    }
    if (Number.isNaN(rate) || rate <= 0) {
      setError("Enter a valid positive hourly rate.");
      return;
    }
    if (Number.isNaN(years) || years < 0) {
      setError("Enter valid years of experience.");
      return;
    }

    try {
      await onSave({
        Bio: bio.trim(),
        HourlyRate: rate,
        ExperienceYears: years,
        PortfolioURL: portfolioURL.trim(),
        AvailabilityStatus: availabilityStatus,
      });
      setSavedMessage(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#e5e5e5]">
        <div>
          <h2 className="text-lg font-semibold text-black">Profile Details</h2>
          <p className="text-sm text-[#737373]">
            Signed in as <span className="font-medium text-black">{fullName}</span>
          </p>
        </div>
        <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black">
          {availabilityStatus}
        </span>
      </div>

      <div>
        <label htmlFor="profile-bio" className="block text-sm font-medium text-black mb-1.5">
          Bio
        </label>
        <textarea
          id="profile-bio"
          rows={3}
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
            setSavedMessage(false);
          }}
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="profile-rate" className="block text-sm font-medium text-black mb-1.5">
            Hourly Rate (USD)
          </label>
          <input
            id="profile-rate"
            type="number"
            min={1}
            value={hourlyRate}
            onChange={(e) => {
              setHourlyRate(e.target.value);
              setSavedMessage(false);
            }}
            className={`${inputClass} font-mono`}
          />
        </div>

        <div>
          <label htmlFor="profile-exp" className="block text-sm font-medium text-black mb-1.5">
            Years of Experience
          </label>
          <input
            id="profile-exp"
            type="number"
            min={0}
            value={experienceYears}
            onChange={(e) => {
              setExperienceYears(e.target.value);
              setSavedMessage(false);
            }}
            className={`${inputClass} font-mono`}
          />
        </div>

        <div>
          <label htmlFor="profile-portfolio" className="block text-sm font-medium text-black mb-1.5">
            Portfolio URL
          </label>
          <input
            id="profile-portfolio"
            type="url"
            value={portfolioURL}
            onChange={(e) => {
              setPortfolioURL(e.target.value);
              setSavedMessage(false);
            }}
            placeholder="https://github.com/username"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="profile-availability" className="block text-sm font-medium text-black mb-1.5">
            Availability
          </label>
          <select
            id="profile-availability"
            value={availabilityStatus}
            onChange={(e) => {
              setAvailabilityStatus(e.target.value as "Available" | "Busy");
              setSavedMessage(false);
            }}
            className={inputClass}
          >
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
        >
          Save Changes
        </button>
        {savedMessage && (
          <span className="text-sm font-mono text-[#525252]" role="status">
            Changes saved.
          </span>
        )}
      </div>
    </form>
  );
}

export default function FreelancerProfilePage() {
  const { currentUser, freelancers, users, updateFreelancerProfile } = useRole();
  const {
    aiSkills,
    aiServices,
    freelancerSkills,
    freelancerServices,
    addFreelancerSkill,
    removeFreelancerSkill,
    addFreelancerService,
    removeFreelancerService,
  } = usePlatform();

  const activeFreelancer =
    freelancers.find((f) => f.UserID === currentUser?.UserID) ?? freelancers[0];
  const activeUser =
    users.find((u) => u.UserID === activeFreelancer?.UserID) ?? users[0];

  const [selectedSkillId, setSelectedSkillId] = useState<string>("");
  const [selectedProficiency, setSelectedProficiency] =
    useState<ProficiencyLevel>("Intermediate");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [serviceRateInput, setServiceRateInput] = useState<string>("");
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [skillError, setSkillError] = useState<string | null>(null);

  if (!activeFreelancer || !activeUser) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-10">
        <p className="text-sm font-mono text-[#737373]">Loading freelancer profile...</p>
      </section>
    );
  }

  const mySkills = freelancerSkills.filter(
    (fs) => fs.FreelancerID === activeFreelancer.UserID
  );
  const myServices = freelancerServices.filter(
    (fs) => fs.FreelancerID === activeFreelancer.UserID
  );

  const availableSkills = aiSkills.filter(
    (skill) => !mySkills.some((ms) => ms.SkillID === skill.SkillID)
  );
  const availableServices = aiServices.filter(
    (service) => !myServices.some((ms) => ms.ServiceID === service.ServiceID)
  );

  const effectiveSkillId =
    selectedSkillId && availableSkills.some((s) => String(s.SkillID) === selectedSkillId)
      ? selectedSkillId
      : availableSkills[0]
        ? String(availableSkills[0].SkillID)
        : "";

  const effectiveServiceId =
    selectedServiceId &&
    availableServices.some((s) => String(s.ServiceID) === selectedServiceId)
      ? selectedServiceId
      : availableServices[0]
        ? String(availableServices[0].ServiceID)
        : "";

  const handleAddSkill = async (e: FormEvent) => {
    e.preventDefault();
    setSkillError(null);
    if (!effectiveSkillId) return;
    try {
      await addFreelancerSkill(
        activeFreelancer.UserID,
        Number(effectiveSkillId),
        selectedProficiency
      );
      setSelectedSkillId("");
    } catch (err) {
      setSkillError(err instanceof Error ? err.message : "Failed to add skill.");
    }
  };

  const handleAddService = async (e: FormEvent) => {
    e.preventDefault();
    setServiceError(null);
    if (!effectiveServiceId) return;

    const rate = Number(serviceRateInput);
    if (!serviceRateInput.trim() || Number.isNaN(rate) || rate <= 0) {
      setServiceError("Enter a valid positive rate.");
      return;
    }

    try {
      await addFreelancerService(
        activeFreelancer.UserID,
        Number(effectiveServiceId),
        rate
      );
      setSelectedServiceId("");
      setServiceRateInput("");
    } catch (err) {
      setServiceError(err instanceof Error ? err.message : "Failed to add service.");
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="pb-6 border-b border-[#e5e5e5]">
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
          Profile &amp; Skills
        </h1>
        <p className="mt-1.5 text-[15px] text-[#737373]">
          Manage your engineering profile, technical skills, and offered AI services.
        </p>
      </div>

      <ProfileDetailsForm
        key={activeFreelancer.UserID}
        freelancer={activeFreelancer}
        fullName={activeUser.FullName}
        onSave={(patch) => updateFreelancerProfile(activeFreelancer.UserID, patch)}
      />

      <div className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#e5e5e5]">
          <div>
            <h2 className="text-lg font-semibold text-black">AI Skills</h2>
            <p className="text-sm text-[#737373]">
              Highlight your technical stack and proficiency across AI domains.
            </p>
          </div>
          <span className="font-mono text-xs text-[#737373]">{mySkills.length} added</span>
        </div>

        {mySkills.length === 0 ? (
          <p className="text-sm text-[#737373]">No skills added yet.</p>
        ) : (
          <div className="divide-y divide-[#e5e5e5] border border-[#e5e5e5] rounded-lg overflow-hidden">
            {mySkills.map((item) => {
              const skill = aiSkills.find((s) => s.SkillID === item.SkillID);
              if (!skill) return null;
              return (
                <div
                  key={item.SkillID}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white"
                >
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-[13px] text-black">
                      {skill.SkillName}
                    </span>
                    <span className="text-xs text-[#737373]">{skill.DomainCategory}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full border border-[#e5e5e5] bg-white font-mono text-xs text-[#525252]">
                      {item.ProficiencyLevel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        removeFreelancerSkill(activeFreelancer.UserID, item.SkillID)
                      }
                      aria-label={`Remove ${skill.SkillName}`}
                      className="inline-flex items-center justify-center h-7 w-7 rounded-full border border-[#e5e5e5] bg-white text-[#525252] hover:text-black hover:border-black transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {availableSkills.length > 0 && (
          <form
            onSubmit={handleAddSkill}
            className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-3 pt-2"
          >
            <select
              aria-label="Select AI skill"
              value={effectiveSkillId}
              onChange={(e) => setSelectedSkillId(e.target.value)}
              className={inputClass}
            >
              {availableSkills.map((skill) => (
                <option key={skill.SkillID} value={skill.SkillID}>
                  {skill.SkillName} — {skill.DomainCategory}
                </option>
              ))}
            </select>

            <select
              aria-label="Select proficiency level"
              value={selectedProficiency}
              onChange={(e) =>
                setSelectedProficiency(e.target.value as ProficiencyLevel)
              }
              className={inputClass}
            >
              {PROFICIENCY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add Skill</span>
            </button>
          </form>
        )}
        {skillError && <p className="text-xs text-[#525252]">{skillError}</p>}
      </div>

      <div className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#e5e5e5]">
          <div>
            <h2 className="text-lg font-semibold text-black">AI Services</h2>
            <p className="text-sm text-[#737373]">
              Define the specialized AI services you offer and your hourly rate.
            </p>
          </div>
          <span className="font-mono text-xs text-[#737373]">{myServices.length} offered</span>
        </div>

        {myServices.length === 0 ? (
          <p className="text-sm text-[#737373]">No services added yet.</p>
        ) : (
          <div className="divide-y divide-[#e5e5e5] border border-[#e5e5e5] rounded-lg overflow-hidden">
            {myServices.map((item) => {
              const service = aiServices.find((s) => s.ServiceID === item.ServiceID);
              if (!service) return null;
              return (
                <div
                  key={item.ServiceID}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-black">{service.ServiceName}</p>
                    <p className="text-xs text-[#737373]">{service.ServiceCategory}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black">
                      ${item.ServiceRate}/hr
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        removeFreelancerService(activeFreelancer.UserID, item.ServiceID)
                      }
                      aria-label={`Remove ${service.ServiceName}`}
                      className="inline-flex items-center justify-center h-7 w-7 rounded-full border border-[#e5e5e5] bg-white text-[#525252] hover:text-black hover:border-black transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {availableServices.length > 0 && (
          <form onSubmit={handleAddService} className="space-y-2 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px_auto] gap-3">
              <select
                aria-label="Select AI service"
                value={effectiveServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className={inputClass}
              >
                {availableServices.map((service) => (
                  <option key={service.ServiceID} value={service.ServiceID}>
                    {service.ServiceName} — {service.ServiceCategory}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                aria-label="Service rate in USD per hour"
                value={serviceRateInput}
                onChange={(e) => {
                  setServiceRateInput(e.target.value);
                  setServiceError(null);
                }}
                placeholder="Rate ($/hr)"
                className={`${inputClass} font-mono`}
              />

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Add Service</span>
              </button>
            </div>
            {serviceError && <p className="text-xs text-[#525252]">{serviceError}</p>}
          </form>
        )}
      </div>
    </section>
  );
}