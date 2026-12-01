"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  FileText,
  FolderKanban,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  UserCheck,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import type { Role } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const ROLE_NAV_ITEMS: Record<Exclude<Role, "Guest">, NavItem[]> = {
  Freelancer: [
    { label: "Profile & Skills", href: "/freelancer/profile", icon: UserCircle },
    { label: "Browse Projects", href: "/freelancer/projects", icon: Briefcase },
    { label: "My Proposals", href: "/freelancer/proposals", icon: FileText },
  ],
  Client: [
    { label: "My Projects", href: "/client/projects", icon: FolderKanban },
    { label: "Post Project", href: "/client/projects/new", icon: PlusCircle },
    { label: "Assignments & Payments", href: "/client/assignments", icon: UserCheck },
  ],
  Admin: [
    { label: "Manage Users", href: "/admin/users", icon: Users },
    { label: "AI Skills & Services", href: "/admin/taxonomy", icon: Layers },
  ],
  Manager: [
    { label: "Analytics Dashboard", href: "/manager/dashboard", icon: BarChart3 },
  ],
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { role, currentUser } = useRole();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!currentUser || role === "Guest") {
    return null;
  }

  const items = ROLE_NAV_ITEMS[role];
  const initial = currentUser?.FullName.trim().charAt(0).toUpperCase() ?? "?";

  const renderSidebarBody = (collapsed: boolean, showToggle: boolean) => (
    <>
      <div
        className={`flex items-center mb-3 ${
          collapsed ? "justify-center" : "justify-between px-2"
        }`}
      >
        {!collapsed && (
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#737373] truncate">
            {role} Workspace
          </p>
        )}
        {showToggle && (
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={collapsed ? "Open sidebar" : "Close sidebar"}
            aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
            className="inline-flex items-center justify-center h-8 w-8 rounded-full text-[#525252] hover:bg-[#fafafa] hover:text-black border border-transparent hover:border-[#e5e5e5] transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <div className="overflow-y-auto flex-1">
        <nav aria-label={`${role} navigation`} className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={`flex items-center rounded-full text-sm transition-colors ${
                  collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-2.5 h-10 px-3.5"
                } ${
                  isActive
                    ? "bg-[#fafafa] text-black font-semibold border border-[#e5e5e5]"
                    : "text-[#525252] font-normal hover:bg-[#fafafa] hover:text-black"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {currentUser && (
        <div
          className={`mt-auto pt-4 border-t border-[#e5e5e5] ${
            collapsed ? "flex justify-center" : "px-2"
          }`}
        >
          {collapsed ? (
            <div
              title={`${currentUser.FullName} (${currentUser.Email})`}
              className="h-9 w-9 rounded-full bg-[#fafafa] border border-[#e5e5e5] flex items-center justify-center font-mono text-xs font-medium text-black select-none"
            >
              {initial}
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-black truncate">
                {currentUser.FullName}
              </p>
              <p className="text-xs font-mono text-[#737373] truncate">
                {currentUser.Email}
              </p>
              <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-full border border-[#e5e5e5] bg-[#fafafa] text-xs text-[#525252]">
                <span>{currentUser.AccountStatus}</span>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex sticky top-14 h-[calc(100vh-3.5rem)] flex-col justify-between shrink-0 bg-white border-r border-[#e5e5e5] transition-all duration-200 ${
          isCollapsed ? "w-16 px-2.5 py-4" : "w-60 p-4"
        }`}
      >
        {renderSidebarBody(isCollapsed, true)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/20"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-60 max-w-[80vw] bg-white border-r border-[#e5e5e5] p-4 h-full flex flex-col justify-between">
            {renderSidebarBody(false, false)}
          </aside>
        </div>
      )}
    </>
  );
}
