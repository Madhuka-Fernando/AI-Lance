"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEFAULT_ROUTE_BY_ROLE, useRole, type AuthRole } from "@/context/RoleContext";

interface DemoAccount {
  role: AuthRole;
  email: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { role: "Freelancer", email: "kasun.wijesinghe@ailance.lk" },
  { role: "Client", email: "ruwanthi@lankacarehealth.lk" },
  { role: "Admin", email: "priya.nadesan@ailance.lk" },
  { role: "Manager", email: "sachini.alwis@ailance.lk" },
];

export default function LoginPage() {
  const { login } = useRole();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok || !result.role) {
      setError(result.error ?? "Unable to sign in.");
      return;
    }

    router.push(DEFAULT_ROUTE_BY_ROLE[result.role]);
  };

  const handleFillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("demo1234");
    setError(null);
  };

  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#e5e5e5] bg-white p-8">
        <div className="mb-6">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-[#737373]">
            Access your AI-Lance workspace with your registered email.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-black mb-1.5">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.com"
              className="w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-black mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#737373]">
          New to AI-Lance?{" "}
          <Link href="/register" className="font-medium text-black hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-6 pt-5 border-t border-[#e5e5e5]">
          <p className="text-xs font-mono uppercase tracking-wider text-[#737373] mb-3">
            Demo Credentials (Click to Fill)
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((demo) => (
              <button
                key={demo.role}
                type="button"
                onClick={() => handleFillDemo(demo.email)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#e5e5e5] bg-[#fafafa] hover:border-black transition-colors text-left cursor-pointer"
              >
                <span className="text-xs font-mono text-black truncate">
                  {demo.email}
                </span>
                <span className="shrink-0 px-2.5 py-0.5 rounded-full border border-[#e5e5e5] bg-white font-mono text-[11px] text-[#525252]">
                  {demo.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
