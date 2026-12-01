export type Role = "Guest" | "Freelancer" | "Client" | "Admin" | "Manager";

export type AccountStatus = "Active" | "Suspended";

export type AvailabilityStatus = "Available" | "Busy" | "Unavailable";

export type DomainCategory =
  | "Machine Learning"
  | "Deep Learning"
  | "NLP"
  | "Computer Vision"
  | "Generative AI"
  | "Data Analytics";

export type ProficiencyLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export type ProjectStatus = "Open" | "In Progress" | "Completed" | "Cancelled";

export type ProposalStatus = "Pending" | "Accepted" | "Rejected" | "Withdrawn";

export type AssignmentStatus = "Active" | "Completed" | "Terminated";

export type PaymentStatus = "Pending" | "Completed" | "Failed" | "Refunded";

export type PaymentMethod =
  | "Credit Card"
  | "Bank Transfer"
  | "PayPal"
  | "Stripe"
  | "Escrow"
  | "Wire";

export type ReviewerRole = "Client" | "Freelancer";

export interface User {
  UserID: number;
  FullName: string;
  Email: string;
  PasswordHash: string;
  Phone: string;
  AccountStatus: AccountStatus;
  CreatedAt: string;
}

export interface Freelancer {
  UserID: number;
  Bio: string;
  HourlyRate: number;
  ExperienceYears: number;
  PortfolioURL: string;
  AvailabilityStatus: AvailabilityStatus;
}

export interface Client {
  UserID: number;
  OrganizationName: string;
  Industry: string;
  CompanySize: string;
  Website: string;
}

export interface Admin {
  UserID: number;
  AdminLevel: string;
  Department: string;
}

export interface Manager {
  UserID: number;
  ManagementTitle: string;
  ReportingRegion: string;
}

export interface AISkill {
  SkillID: number;
  SkillName: string;
  DomainCategory: DomainCategory;
  Description: string;
}

export interface AIService {
  ServiceID: number;
  ServiceName: string;
  ServiceCategory: DomainCategory;
  Description: string;
}

export interface Project {
  ProjectID: number;
  ClientID: number;
  Title: string;
  Description: string;
  Budget: number;
  Deadline: string;
  ProjectStatus: ProjectStatus;
  PostedDate: string;
}

export interface Proposal {
  ProposalID: number;
  ProjectID: number;
  FreelancerID: number;
  BidAmount: number;
  EstimatedDays: number;
  CoverLetter: string;
  SubmittedDate: string;
  ProposalStatus: ProposalStatus;
}

export interface Assignment {
  AssignmentID: number;
  ProjectID: number;
  FreelancerID: number;
  StartDate: string;
  EndDate: string | null;
  AgreedAmount: number;
  AssignmentStatus: AssignmentStatus;
}

export interface Payment {
  PaymentID: number;
  AssignmentID: number;
  Amount: number;
  PlatformFee: number;
  PaymentDate: string;
  PaymentMethod: PaymentMethod;
  PaymentStatus: PaymentStatus;
}

export interface Review {
  ReviewID: number;
  AssignmentID: number;
  ReviewerID: number;
  Rating: number;
  Comment: string;
  ReviewDate: string;
  ReviewerRole: ReviewerRole;
}

export interface FreelancerSkill {
  FreelancerID: number;
  SkillID: number;
  ProficiencyLevel: ProficiencyLevel;
}

export interface FreelancerService {
  FreelancerID: number;
  ServiceID: number;
  ServiceRate: number;
}

export interface ProjectSkill {
  ProjectID: number;
  SkillID: number;
  RequiredLevel: ProficiencyLevel;
}
