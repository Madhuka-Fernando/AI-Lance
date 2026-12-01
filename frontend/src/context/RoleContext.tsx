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
  Admin,
  AvailabilityStatus,
  Client,
  Freelancer,
  Manager,
  Role,
  User,
} from "@/types";
import { api } from "@/lib/api";

export type AuthRole = Exclude<Role, "Guest">;

const STORAGE_KEY = "ailance_user";

export const DEFAULT_ROUTE_BY_ROLE: Record<Role, string> = {
  Guest: "/",
  Freelancer: "/freelancer/projects",
  Client: "/client/projects",
  Admin: "/admin/users",
  Manager: "/manager/dashboard",
};

export interface RegisterUserData {
  FullName: string;
  Email: string;
  Password: string;
  Phone: string;
}

export type RegisterRoleData =
  | {
      role: "Freelancer";
      Bio: string;
      HourlyRate: number;
      ExperienceYears: number;
      PortfolioURL: string;
      AvailabilityStatus: Extract<AvailabilityStatus, "Available" | "Busy">;
    }
  | {
      role: "Client";
      OrganizationName: string;
      Industry: string;
      CompanySize: string;
      Website: string;
    }
  | {
      role: "Admin";
      AdminLevel: string;
      Department: string;
    }
  | {
      role: "Manager";
      ManagementTitle: string;
      ReportingRegion: string;
    };

export interface AuthResult {
  ok: boolean;
  error?: string;
  role?: AuthRole;
}

interface ApiUserRow {
  UserID: number;
  FullName: string;
  Email: string;
  Phone: string | null;
  AccountStatus: "Active" | "Suspended";
  CreatedAt: string;
  Role: AuthRole | null;
  RoleDetails: Record<string, unknown> | null;
}

interface StoredSession {
  user: User;
  role: AuthRole;
}

interface RoleContextValue {
  role: Role;
  currentUser: User | null;
  isAuthLoading: boolean;
  users: User[];
  freelancers: Freelancer[];
  clients: Client[];
  admins: Admin[];
  managers: Manager[];
  isLoading: boolean;
  error: string | null;
  refreshUsers: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (
    userData: RegisterUserData,
    roleData: RegisterRoleData
  ) => Promise<AuthResult>;
  logout: () => void;
  updateFreelancerProfile: (
    userId: number,
    patch: Partial<Omit<Freelancer, "UserID">>
  ) => Promise<void>;
  toggleUserStatus: (userId: number) => Promise<void>;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

function formatDate(value: string | null | undefined): string {
  return value ? String(value).slice(0, 10) : "";
}

function toBaseUser(row: ApiUserRow): User {
  return {
    UserID: row.UserID,
    FullName: row.FullName,
    Email: row.Email,
    PasswordHash: "",
    Phone: row.Phone ?? "",
    AccountStatus: row.AccountStatus,
    CreatedAt: formatDate(row.CreatedAt),
  };
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("Guest");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hydrate persisted session from localStorage without auto-logging in a default user
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredSession;
        if (parsed?.user?.UserID && parsed?.role) {
          setCurrentUser(parsed.user);
          setRoleState(parsed.role);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  const persistSession = (user: User, assignedRole: AuthRole) => {
    setCurrentUser(user);
    setRoleState(assignedRole);
    try {
      const payload: StoredSession = { user, role: assignedRole };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  };

  const refreshUsers = useCallback(async () => {
    try {
      const rows = await api.get<ApiUserRow[]>("/users");
      const nextUsers: User[] = [];
      const nextFreelancers: Freelancer[] = [];
      const nextClients: Client[] = [];
      const nextAdmins: Admin[] = [];
      const nextManagers: Manager[] = [];

      for (const row of rows) {
        nextUsers.push(toBaseUser(row));
        const details = row.RoleDetails ?? {};

        if (row.Role === "Freelancer") {
          nextFreelancers.push({
            UserID: row.UserID,
            Bio: String(details.Bio ?? ""),
            HourlyRate: Number(details.HourlyRate ?? 0),
            ExperienceYears: Number(details.ExperienceYears ?? 0),
            PortfolioURL: String(details.PortfolioURL ?? ""),
            AvailabilityStatus:
              (details.AvailabilityStatus as AvailabilityStatus) ?? "Available",
          });
        } else if (row.Role === "Client") {
          nextClients.push({
            UserID: row.UserID,
            OrganizationName: String(details.OrganizationName ?? ""),
            Industry: String(details.Industry ?? ""),
            CompanySize: String(details.CompanySize ?? ""),
            Website: String(details.Website ?? ""),
          });
        } else if (row.Role === "Admin") {
          nextAdmins.push({
            UserID: row.UserID,
            AdminLevel: String(details.AdminLevel ?? ""),
            Department: String(details.Department ?? ""),
          });
        } else if (row.Role === "Manager") {
          nextManagers.push({
            UserID: row.UserID,
            ManagementTitle: String(details.ManagementTitle ?? ""),
            ReportingRegion: String(details.ReportingRegion ?? ""),
          });
        }
      }

      setUsers(nextUsers);
      setFreelancers(nextFreelancers);
      setClients(nextClients);
      setAdmins(nextAdmins);
      setManagers(nextManagers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      return { ok: false, error: "Email and password are required." };
    }

    try {
      const data = await api.post<ApiUserRow>("/auth/login", {
        Email: normalizedEmail,
        Password: password,
      });

      if (!data.Role) {
        return { ok: false, error: "Account role could not be determined." };
      }

      persistSession(toBaseUser(data), data.Role);
      await refreshUsers();
      return { ok: true, role: data.Role };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Unable to sign in.",
      };
    }
  };

  const register = async (
    userData: RegisterUserData,
    roleData: RegisterRoleData
  ): Promise<AuthResult> => {
    try {
      const { role: selectedRole, ...roleFields } = roleData;
      const data = await api.post<ApiUserRow>("/auth/register", {
        FullName: userData.FullName.trim(),
        Email: userData.Email.trim().toLowerCase(),
        Password: userData.Password,
        Phone: userData.Phone.trim(),
        Role: selectedRole,
        ...roleFields,
      });

      const assignedRole = data.Role ?? selectedRole;
      persistSession(toBaseUser(data), assignedRole);
      await refreshUsers();
      return { ok: true, role: assignedRole };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Registration failed.",
      };
    }
  };

  const logout = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setCurrentUser(null);
    setRoleState("Guest");
  };

  const updateFreelancerProfile = async (
    userId: number,
    patch: Partial<Omit<Freelancer, "UserID">>
  ) => {
    const existing = freelancers.find((f) => f.UserID === userId);
    const payload = {
      Bio: patch.Bio ?? existing?.Bio ?? "",
      HourlyRate: patch.HourlyRate ?? existing?.HourlyRate ?? 0,
      ExperienceYears: patch.ExperienceYears ?? existing?.ExperienceYears ?? 0,
      PortfolioURL: patch.PortfolioURL ?? existing?.PortfolioURL ?? "",
      AvailabilityStatus:
        patch.AvailabilityStatus ?? existing?.AvailabilityStatus ?? "Available",
    };

    await api.put(`/freelancers/${userId}`, payload);
    await refreshUsers();
  };

  const toggleUserStatus = async (userId: number) => {
    if (currentUser?.UserID === userId) return;
    const target = users.find((u) => u.UserID === userId);
    if (!target) return;

    const nextStatus =
      target.AccountStatus === "Active" ? "Suspended" : "Active";
    await api.patch(`/admin/users/${userId}/status`, {
      AccountStatus: nextStatus,
    });
    await refreshUsers();
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        currentUser,
        isAuthLoading,
        users,
        freelancers,
        clients,
        admins,
        managers,
        isLoading,
        error,
        refreshUsers,
        login,
        register,
        logout,
        updateFreelancerProfile,
        toggleUserStatus,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return ctx;
}
