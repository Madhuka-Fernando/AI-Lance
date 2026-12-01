"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useRole } from "@/context/RoleContext";

interface NavbarProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function Navbar({ mobileMenuOpen, onToggleMobileMenu }: NavbarProps) {
  const { role, currentUser, logout } = useRole();
  const router = useRouter();

  const handleSignOut = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-white border-b border-[#e5e5e5]">
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          {currentUser && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#e5e5e5] bg-white text-black hover:bg-[#fafafa] transition-colors"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-black"
          >
            AI-Lance
          </Link>
        </div>

        <div className="flex items-center justify-end gap-2.5 sm:gap-3 shrink-0">
          {currentUser ? (
            <>
              <span className="hidden sm:inline text-sm font-medium text-black max-w-[160px] truncate">
                {currentUser.FullName}
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-xs text-[#525252]">
                {role}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center h-9 px-3.5 sm:px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center h-9 px-3.5 sm:px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center h-9 px-3.5 sm:px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors whitespace-nowrap"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
