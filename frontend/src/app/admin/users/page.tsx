"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useRole, type AuthRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { AccountStatus } from "@/types";

type RoleFilter = "All" | AuthRole;
type StatusFilter = "All" | AccountStatus;

const ROLE_FILTERS: RoleFilter[] = ["All", "Freelancer", "Client", "Admin", "Manager"];
const STATUS_FILTERS: StatusFilter[] = ["All", "Active", "Suspended"];

export default function AdminUsersPage() {
  const { currentUser, users, freelancers, clients, admins, managers } = useRole();
  const { toggleUserStatus } = usePlatform();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const getUserRole = (userId: number): AuthRole => {
    if (freelancers.some((f) => f.UserID === userId)) return "Freelancer";
    if (clients.some((c) => c.UserID === userId)) return "Client";
    if (admins.some((a) => a.UserID === userId)) return "Admin";
    if (managers.some((m) => m.UserID === userId)) return "Manager";
    return "Freelancer";
  };

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.AccountStatus === "Active").length;
  const suspendedCount = users.filter((u) => u.AccountStatus === "Suspended").length;

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users.filter((user) => {
      const userRole = getUserRole(user.UserID);
      if (roleFilter !== "All" && userRole !== roleFilter) return false;
      if (statusFilter !== "All" && user.AccountStatus !== statusFilter) return false;
      if (!query) return true;
      return (
        user.FullName.toLowerCase().includes(query) ||
        user.Email.toLowerCase().includes(query) ||
        userRole.toLowerCase().includes(query)
      );
    });
  }, [users, freelancers, clients, admins, managers, searchQuery, roleFilter, statusFilter]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="pb-6 border-b border-[#e5e5e5]">
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
          Manage Users
        </h1>
        <p className="mt-1.5 text-[15px] text-[#737373]">
          Review registered accounts across platform roles and manage account access.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Total Users</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-black">
            {totalCount}
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Active Users</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-black">
            {activeCount}
          </p>
        </div>
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-5">
          <p className="text-xs text-[#737373]">Suspended Users</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-black">
            {suspendedCount}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#737373]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by full name, email, or role..."
              aria-label="Search users"
              className="w-full h-9 pl-9 pr-9 rounded-full bg-[#fafafa] border border-[#e5e5e5] text-sm text-black placeholder:text-[#737373] focus:outline-none focus-visible:outline-none focus:border-black focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear user search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-5 w-5 rounded-full text-[#737373] hover:text-black cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter;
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
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by role">
          {ROLE_FILTERS.map((filter) => {
            const active = roleFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setRoleFilter(filter)}
                className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-black text-white border border-black"
                    : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black hover:border-[#d4d4d4]"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center">
          <p className="text-sm font-medium text-black">No users match your filters.</p>
          <p className="mt-1 text-sm text-[#737373]">
            Adjust the search term, role filter, or status filter to view accounts.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-[#e5e5e5] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#e5e5e5] text-xs uppercase tracking-wider text-[#737373]">
                <th className="py-3 px-4 font-medium">Full Name</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Joined</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5] text-sm">
              {filteredUsers.map((user) => {
                const userRole = getUserRole(user.UserID);
                const isSelf = currentUser?.UserID === user.UserID;
                const isActive = user.AccountStatus === "Active";

                return (
                  <tr key={user.UserID} className="bg-white">
                    <td className="py-3.5 px-4 font-medium text-black whitespace-nowrap">
                      {user.FullName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#525252]">
                      {user.Email}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-[#e5e5e5] bg-[#fafafa] font-mono text-xs text-[#525252]">
                        {userRole}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#525252] whitespace-nowrap">
                      {user.CreatedAt}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${
                          isActive
                            ? "bg-black text-white border-black"
                            : "bg-white text-[#737373] border-[#d4d4d4]"
                        }`}
                      >
                        {user.AccountStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isSelf ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center justify-center h-8 px-3.5 rounded-full bg-[#fafafa] text-[#a3a3a3] border border-[#e5e5e5] text-xs font-medium cursor-not-allowed"
                        >
                          Current User
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(user.UserID)}
                          className="inline-flex items-center justify-center h-8 px-3.5 rounded-full bg-white text-black border border-[#d4d4d4] text-xs font-medium hover:bg-[#fafafa] hover:border-black transition-colors cursor-pointer"
                        >
                          {isActive ? "Suspend" : "Activate"}
                        </button>
                      )}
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