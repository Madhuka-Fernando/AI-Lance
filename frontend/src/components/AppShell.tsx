"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import {
  DEFAULT_ROUTE_BY_ROLE,
  useRole,
  type AuthRole,
} from "@/context/RoleContext";

function getRequiredRoleForPath(pathname: string): AuthRole | null {
  if (pathname === "/freelancer" || pathname.startsWith("/freelancer/")) {
    return "Freelancer";
  }
  if (pathname === "/client" || pathname.startsWith("/client/")) {
    return "Client";
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return "Admin";
  }
  if (pathname === "/manager" || pathname.startsWith("/manager/")) {
    return "Manager";
  }
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser, role, isAuthLoading } = useRole();
  const pathname = usePathname();
  const router = useRouter();

  const requiredRole = getRequiredRoleForPath(pathname);

  useEffect(() => {
    if (isAuthLoading || !requiredRole) return;

    if (!currentUser || role === "Guest") {
      router.replace("/login");
      return;
    }

    if (role !== requiredRole) {
      router.replace(DEFAULT_ROUTE_BY_ROLE[role]);
    }
  }, [isAuthLoading, requiredRole, currentUser, role, router]);

  const isRestricted =
    Boolean(requiredRole) &&
    (isAuthLoading || !currentUser || role !== requiredRole);

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />
      <div className="flex-1 flex items-start w-full max-w-[1440px] mx-auto">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="flex-1 min-w-0 bg-white">
          {isRestricted && (
            <div className="max-w-5xl mx-auto px-6 py-16">
              <p className="text-sm font-mono text-[#737373]">
                {isAuthLoading ? "Checking session..." : "Redirecting..."}
              </p>
            </div>
          )}
          <div className={isRestricted ? "hidden" : undefined} aria-hidden={isRestricted || undefined}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
