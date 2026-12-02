"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import type { AIService, AISkill, DomainCategory } from "@/types";

type TaxonomyTab = "skills" | "services";

const DOMAIN_CATEGORIES: DomainCategory[] = [
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Generative AI",
  "Data Analytics",
];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

export default function AdminTaxonomyPage() {
  const {
    aiSkills,
    aiServices,
    addSkill,
    updateSkill,
    deleteSkill,
    addService,
    updateService,
    deleteService,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<TaxonomyTab>("skills");

  // Skill form state
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillDomain, setSkillDomain] = useState<DomainCategory>("Machine Learning");
  const [skillDescription, setSkillDescription] = useState("");
  const [skillError, setSkillError] = useState<string | null>(null);

  // Service form state
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [serviceName, setServiceName] = useState("");
  const [serviceCategory, setServiceCategory] =
    useState<DomainCategory>("Machine Learning");
  const [serviceDescription, setServiceDescription] = useState("");
  const [serviceError, setServiceError] = useState<string | null>(null);

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName("");
    setSkillDomain("Machine Learning");
    setSkillDescription("");
    setSkillError(null);
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setServiceName("");
    setServiceCategory("Machine Learning");
    setServiceDescription("");
    setServiceError(null);
  };

  const handleEditSkill = (skill: AISkill) => {
    setEditingSkillId(skill.SkillID);
    setSkillName(skill.SkillName);
    setSkillDomain(skill.DomainCategory);
    setSkillDescription(skill.Description);
    setSkillError(null);
  };

  const handleSkillSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSkillError(null);

    if (!skillName.trim()) {
      setSkillError("Skill name is required.");
      return;
    }
    if (!skillDescription.trim()) {
      setSkillError("Description is required.");
      return;
    }

    try {
      if (editingSkillId !== null) {
        await updateSkill(editingSkillId, {
          SkillName: skillName,
          DomainCategory: skillDomain,
          Description: skillDescription,
        });
      } else {
        await addSkill({
          SkillName: skillName,
          DomainCategory: skillDomain,
          Description: skillDescription,
        });
      }
      resetSkillForm();
    } catch (err) {
      setSkillError(err instanceof Error ? err.message : "Failed to save skill.");
    }
  };

  const handleDeleteSkill = async (skillId: number) => {
    setSkillError(null);
    try {
      await deleteSkill(skillId);
      if (editingSkillId === skillId) resetSkillForm();
    } catch (err) {
      setSkillError(
        err instanceof Error ? err.message : "Unable to delete AI skill."
      );
    }
  };

  const handleEditService = (service: AIService) => {
    setEditingServiceId(service.ServiceID);
    setServiceName(service.ServiceName);
    setServiceCategory(service.ServiceCategory);
    setServiceDescription(service.Description);
    setServiceError(null);
  };

  const handleServiceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServiceError(null);

    if (!serviceName.trim()) {
      setServiceError("Service name is required.");
      return;
    }
    if (!serviceDescription.trim()) {
      setServiceError("Description is required.");
      return;
    }

    try {
      if (editingServiceId !== null) {
        await updateService(editingServiceId, {
          ServiceName: serviceName,
          ServiceCategory: serviceCategory,
          Description: serviceDescription,
        });
      } else {
        await addService({
          ServiceName: serviceName,
          ServiceCategory: serviceCategory,
          Description: serviceDescription,
        });
      }
      resetServiceForm();
    } catch (err) {
      setServiceError(
        err instanceof Error ? err.message : "Failed to save service."
      );
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    setServiceError(null);
    try {
      await deleteService(serviceId);
      if (editingServiceId === serviceId) resetServiceForm();
    } catch (err) {
      setServiceError(
        err instanceof Error ? err.message : "Unable to delete AI service."
      );
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="pb-6 border-b border-[#e5e5e5]">
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
          AI Skills &amp; Services
        </h1>
        <p className="mt-1.5 text-[15px] text-[#737373]">
          Maintain the master catalog of technical AI skills and marketplace service offerings.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Catalog sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "skills"}
          onClick={() => setActiveTab("skills")}
          className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "skills"
              ? "bg-black text-white border border-black"
              : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
          }`}
        >
          AI Skills ({aiSkills.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "services"}
          onClick={() => setActiveTab("services")}
          className={`h-9 px-5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "services"
              ? "bg-black text-white border border-black"
              : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
          }`}
        >
          AI Services ({aiServices.length})
        </button>
      </div>

      {activeTab === "skills" ? (
        <div className="space-y-6">
          <form
            onSubmit={handleSkillSubmit}
            className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-black">
                {editingSkillId !== null ? "Edit AI Skill" : "Add New AI Skill"}
              </h2>
              {editingSkillId !== null && (
                <button
                  type="button"
                  onClick={resetSkillForm}
                  className="text-xs font-medium text-[#525252] hover:text-black cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="skill-name"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Skill Name
                </label>
                <input
                  id="skill-name"
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="e.g. LangGraph"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="skill-domain"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Domain Category
                </label>
                <select
                  id="skill-domain"
                  value={skillDomain}
                  onChange={(e) => setSkillDomain(e.target.value as DomainCategory)}
                  className={inputClass}
                >
                  {DOMAIN_CATEGORIES.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="skill-desc"
                className="block text-sm font-medium text-black mb-1.5"
              >
                Description
              </label>
              <input
                id="skill-desc"
                type="text"
                value={skillDescription}
                onChange={(e) => setSkillDescription(e.target.value)}
                placeholder="Brief technical description of this AI skill..."
                className={inputClass}
              />
            </div>

            {skillError && (
              <p
                role="alert"
                className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
              >
                {skillError}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
              >
                {editingSkillId === null && <Plus className="h-4 w-4" />}
                <span>{editingSkillId !== null ? "Save Changes" : "Add Skill"}</span>
              </button>
            </div>
          </form>

          <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                  <th className="py-3 px-4 font-medium">Skill</th>
                  <th className="py-3 px-4 font-medium">Domain</th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] text-sm">
                {aiSkills.map((skill) => (
                  <tr key={skill.SkillID} className="bg-white">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-black">
                        {skill.SkillName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#525252] whitespace-nowrap">
                      {skill.DomainCategory}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-[#525252]">
                      {skill.Description}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditSkill(skill)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white text-black border border-[#d4d4d4] text-xs font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSkill(skill.SkillID)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white text-[#525252] border border-[#e5e5e5] text-xs font-medium hover:text-black hover:border-black transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleServiceSubmit}
            className="rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-black">
                {editingServiceId !== null ? "Edit AI Service" : "Add New AI Service"}
              </h2>
              {editingServiceId !== null && (
                <button
                  type="button"
                  onClick={resetServiceForm}
                  className="text-xs font-medium text-[#525252] hover:text-black cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="service-name"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Service Name
                </label>
                <input
                  id="service-name"
                  type="text"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder="e.g. Agentic Workflow Architecture"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="service-category"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Service Category
                </label>
                <select
                  id="service-category"
                  value={serviceCategory}
                  onChange={(e) =>
                    setServiceCategory(e.target.value as DomainCategory)
                  }
                  className={inputClass}
                >
                  {DOMAIN_CATEGORIES.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="service-desc"
                className="block text-sm font-medium text-black mb-1.5"
              >
                Description
              </label>
              <input
                id="service-desc"
                type="text"
                value={serviceDescription}
                onChange={(e) => setServiceDescription(e.target.value)}
                placeholder="Brief summary of deliverables for this service..."
                className={inputClass}
              />
            </div>

            {serviceError && (
              <p
                role="alert"
                className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
              >
                {serviceError}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
              >
                {editingServiceId === null && <Plus className="h-4 w-4" />}
                <span>
                  {editingServiceId !== null ? "Save Changes" : "Add Service"}
                </span>
              </button>
            </div>
          </form>

          <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                  <th className="py-3 px-4 font-medium">Service Name</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] text-sm">
                {aiServices.map((service) => (
                  <tr key={service.ServiceID} className="bg-white">
                    <td className="py-3.5 px-4 font-medium text-black whitespace-nowrap">
                      {service.ServiceName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#525252] whitespace-nowrap">
                      {service.ServiceCategory}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-[#525252]">
                      {service.Description}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditService(service)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white text-black border border-[#d4d4d4] text-xs font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(service.ServiceID)}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white text-[#525252] border border-[#e5e5e5] text-xs font-medium hover:text-black hover:border-black transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}