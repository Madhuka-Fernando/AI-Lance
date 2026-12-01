"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  AIService,
  AISkill,
  Assignment,
  DomainCategory,
  FreelancerService,
  FreelancerSkill,
  Payment,
  PaymentMethod,
  ProficiencyLevel,
  Project,
  ProjectSkill,
  Proposal,
  Review,
} from "@/types";
import { api } from "@/lib/api";
import { useRole } from "@/context/RoleContext";

export interface SubmitProposalInput {
  ProjectID: number;
  FreelancerID: number;
  BidAmount: number;
  EstimatedDays: number;
  CoverLetter: string;
}

export interface CreateProjectInput {
  ClientID: number;
  Title: string;
  Description: string;
  Budget: number;
  Deadline: string;
}

export interface RequiredSkillInput {
  SkillID: number;
  RequiredLevel: ProficiencyLevel;
}

export interface SkillInput {
  SkillName: string;
  DomainCategory: DomainCategory;
  Description: string;
}

export interface ServiceInput {
  ServiceName: string;
  ServiceCategory: DomainCategory;
  Description: string;
}

interface ApiProjectRow extends Project {
  requiredSkills?: ProjectSkill[];
}

interface ApiAssignmentRow extends Assignment {
  payments?: Payment[];
  reviews?: Review[];
}

interface ApiFreelancerRow {
  UserID: number;
  skills?: FreelancerSkill[];
  services?: FreelancerService[];
}

interface PlatformContextValue {
  aiSkills: AISkill[];
  aiServices: AIService[];
  projects: Project[];
  projectSkills: ProjectSkill[];
  proposals: Proposal[];
  assignments: Assignment[];
  payments: Payment[];
  reviews: Review[];
  freelancerSkills: FreelancerSkill[];
  freelancerServices: FreelancerService[];
  isLoading: boolean;
  error: string | null;
  refreshAll: () => Promise<void>;
  toggleUserStatus: (userId: number) => Promise<void>;
  addSkill: (skillData: SkillInput) => Promise<void>;
  updateSkill: (skillId: number, skillData: SkillInput) => Promise<void>;
  deleteSkill: (skillId: number) => Promise<void>;
  addService: (serviceData: ServiceInput) => Promise<void>;
  updateService: (serviceId: number, serviceData: ServiceInput) => Promise<void>;
  deleteService: (serviceId: number) => Promise<void>;
  addFreelancerSkill: (
    freelancerId: number,
    skillId: number,
    proficiencyLevel: ProficiencyLevel
  ) => Promise<void>;
  removeFreelancerSkill: (freelancerId: number, skillId: number) => Promise<void>;
  addFreelancerService: (
    freelancerId: number,
    serviceId: number,
    serviceRate: number
  ) => Promise<void>;
  removeFreelancerService: (
    freelancerId: number,
    serviceId: number
  ) => Promise<void>;
  submitProposal: (input: SubmitProposalInput) => Promise<void>;
  createProject: (
    projectData: CreateProjectInput,
    requiredSkills: RequiredSkillInput[]
  ) => Promise<void>;
  acceptProposal: (proposalId: number) => Promise<void>;
  recordPayment: (
    assignmentId: number,
    amount: number,
    paymentMethod: PaymentMethod
  ) => Promise<void>;
  submitReview: (
    assignmentId: number,
    reviewerId: number,
    rating: number,
    comment: string
  ) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

function formatDate(value: string | null | undefined): string {
  return value ? String(value).slice(0, 10) : "";
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const { toggleUserStatus, refreshUsers } = useRole();

  const [aiSkills, setAISkills] = useState<AISkill[]>([]);
  const [aiServices, setAIServices] = useState<AIService[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectSkills, setProjectSkills] = useState<ProjectSkill[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [freelancerSkills, setFreelancerSkills] = useState<FreelancerSkill[]>([]);
  const [freelancerServices, setFreelancerServices] = useState<
    FreelancerService[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      const [
        skillsRes,
        servicesRes,
        projectsRes,
        proposalsRes,
        assignmentsRes,
        freelancersRes,
      ] = await Promise.all([
        api.get<AISkill[]>("/skills"),
        api.get<AIService[]>("/services"),
        api.get<ApiProjectRow[]>("/projects"),
        api.get<Proposal[]>("/proposals"),
        api.get<ApiAssignmentRow[]>("/assignments"),
        api.get<ApiFreelancerRow[]>("/freelancers"),
      ]);

      setAISkills(skillsRes);
      setAIServices(servicesRes);

      const normalizedProjects: Project[] = [];
      const nextProjectSkills: ProjectSkill[] = [];
      for (const row of projectsRes) {
        normalizedProjects.push({
          ProjectID: row.ProjectID,
          ClientID: row.ClientID,
          Title: row.Title,
          Description: row.Description,
          Budget: Number(row.Budget),
          Deadline: formatDate(row.Deadline),
          ProjectStatus: row.ProjectStatus,
          PostedDate: formatDate(row.PostedDate),
        });
        for (const ps of row.requiredSkills ?? []) {
          nextProjectSkills.push({
            ProjectID: ps.ProjectID,
            SkillID: ps.SkillID,
            RequiredLevel: ps.RequiredLevel,
          });
        }
      }
      setProjects(normalizedProjects);
      setProjectSkills(nextProjectSkills);

      setProposals(
        proposalsRes.map((p) => ({
          ProposalID: p.ProposalID,
          ProjectID: p.ProjectID,
          FreelancerID: p.FreelancerID,
          BidAmount: Number(p.BidAmount),
          EstimatedDays: Number(p.EstimatedDays),
          CoverLetter: p.CoverLetter,
          SubmittedDate: formatDate(p.SubmittedDate),
          ProposalStatus: p.ProposalStatus,
        }))
      );

      const normalizedAssignments: Assignment[] = [];
      const nextPayments: Payment[] = [];
      const nextReviews: Review[] = [];
      for (const row of assignmentsRes) {
        normalizedAssignments.push({
          AssignmentID: row.AssignmentID,
          ProjectID: row.ProjectID,
          FreelancerID: row.FreelancerID,
          StartDate: formatDate(row.StartDate),
          EndDate: row.EndDate ? formatDate(row.EndDate) : null,
          AgreedAmount: Number(row.AgreedAmount),
          AssignmentStatus: row.AssignmentStatus,
        });
        for (const pay of row.payments ?? []) {
          nextPayments.push({
            PaymentID: pay.PaymentID,
            AssignmentID: pay.AssignmentID,
            Amount: Number(pay.Amount),
            PlatformFee: Number(pay.PlatformFee),
            PaymentDate: formatDate(pay.PaymentDate),
            PaymentMethod: pay.PaymentMethod,
            PaymentStatus: pay.PaymentStatus,
          });
        }
        for (const rev of row.reviews ?? []) {
          nextReviews.push({
            ReviewID: rev.ReviewID,
            AssignmentID: rev.AssignmentID,
            ReviewerID: rev.ReviewerID,
            Rating: Number(rev.Rating),
            Comment: rev.Comment ?? "",
            ReviewDate: formatDate(rev.ReviewDate),
            ReviewerRole: rev.ReviewerRole,
          });
        }
      }
      setAssignments(normalizedAssignments);
      setPayments(nextPayments);
      setReviews(nextReviews);

      const nextFreelancerSkills: FreelancerSkill[] = [];
      const nextFreelancerServices: FreelancerService[] = [];
      for (const f of freelancersRes) {
        for (const fs of f.skills ?? []) {
          nextFreelancerSkills.push({
            FreelancerID: fs.FreelancerID,
            SkillID: fs.SkillID,
            ProficiencyLevel: fs.ProficiencyLevel,
          });
        }
        for (const sv of f.services ?? []) {
          nextFreelancerServices.push({
            FreelancerID: sv.FreelancerID,
            ServiceID: sv.ServiceID,
            ServiceRate: Number(sv.ServiceRate),
          });
        }
      }
      setFreelancerSkills(nextFreelancerSkills);
      setFreelancerServices(nextFreelancerServices);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load platform data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const addSkill = async (skillData: SkillInput) => {
    await api.post("/skills", skillData);
    await refreshAll();
  };

  const updateSkill = async (skillId: number, skillData: SkillInput) => {
    await api.put(`/skills/${skillId}`, skillData);
    await refreshAll();
  };

  const deleteSkill = async (skillId: number) => {
    await api.delete(`/skills/${skillId}`);
    await refreshAll();
  };

  const addService = async (serviceData: ServiceInput) => {
    await api.post("/services", serviceData);
    await refreshAll();
  };

  const updateService = async (serviceId: number, serviceData: ServiceInput) => {
    await api.put(`/services/${serviceId}`, serviceData);
    await refreshAll();
  };

  const deleteService = async (serviceId: number) => {
    await api.delete(`/services/${serviceId}`);
    await refreshAll();
  };

  const addFreelancerSkill = async (
    freelancerId: number,
    skillId: number,
    proficiencyLevel: ProficiencyLevel
  ) => {
    await api.post(`/freelancers/${freelancerId}/skills`, {
      SkillID: skillId,
      ProficiencyLevel: proficiencyLevel,
    });
    await refreshAll();
  };

  const removeFreelancerSkill = async (
    freelancerId: number,
    skillId: number
  ) => {
    await api.delete(`/freelancers/${freelancerId}/skills/${skillId}`);
    await refreshAll();
  };

  const addFreelancerService = async (
    freelancerId: number,
    serviceId: number,
    serviceRate: number
  ) => {
    await api.post(`/freelancers/${freelancerId}/services`, {
      ServiceID: serviceId,
      ServiceRate: serviceRate,
    });
    await refreshAll();
  };

  const removeFreelancerService = async (
    freelancerId: number,
    serviceId: number
  ) => {
    await api.delete(`/freelancers/${freelancerId}/services/${serviceId}`);
    await refreshAll();
  };

  const submitProposal = async (input: SubmitProposalInput) => {
    await api.post("/proposals", input);
    await refreshAll();
  };

  const createProject = async (
    projectData: CreateProjectInput,
    requiredSkills: RequiredSkillInput[]
  ) => {
    await api.post("/projects", {
      ...projectData,
      requiredSkills,
    });
    await refreshAll();
  };

  const acceptProposal = async (proposalId: number) => {
    const chosen = proposals.find((p) => p.ProposalID === proposalId);
    if (!chosen) return;

    await api.post("/assignments", {
      ProjectID: chosen.ProjectID,
      FreelancerID: chosen.FreelancerID,
      AgreedAmount: chosen.BidAmount,
    });
    await Promise.all([refreshAll(), refreshUsers()]);
  };

  const recordPayment = async (
    assignmentId: number,
    amount: number,
    paymentMethod: PaymentMethod
  ) => {
    await api.post("/payments", {
      AssignmentID: assignmentId,
      Amount: amount,
      PaymentMethod: paymentMethod,
    });
    await refreshAll();
  };

  const submitReview = async (
    assignmentId: number,
    reviewerId: number,
    rating: number,
    comment: string
  ) => {
    await api.post("/reviews", {
      AssignmentID: assignmentId,
      ReviewerID: reviewerId,
      Rating: rating,
      Comment: comment.trim(),
      ReviewerRole: "Client",
    });
    await refreshAll();
  };

  return (
    <PlatformContext.Provider
      value={{
        aiSkills,
        aiServices,
        projects,
        projectSkills,
        proposals,
        assignments,
        payments,
        reviews,
        freelancerSkills,
        freelancerServices,
        isLoading,
        error,
        refreshAll,
        toggleUserStatus,
        addSkill,
        updateSkill,
        deleteSkill,
        addService,
        updateService,
        deleteService,
        addFreelancerSkill,
        removeFreelancerSkill,
        addFreelancerService,
        removeFreelancerService,
        submitProposal,
        createProject,
        acceptProposal,
        recordPayment,
        submitReview,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return ctx;
}
