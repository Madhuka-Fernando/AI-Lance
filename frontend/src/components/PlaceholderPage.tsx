import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
  route: string;
  roleLabel: string;
  entities?: string[];
  actionLabel?: string;
  actionHref?: string;
}

export function PlaceholderPage({
  title,
  description,
  route,
  roleLabel,
  actionLabel,
  actionHref,
}: PlaceholderPageProps) {
  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#e5e5e5]">
        <div>
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-[#e5e5e5] bg-[#fafafa] text-xs text-[#525252]">
              {roleLabel}
            </span>
            <span className="font-mono text-xs text-[#737373]">{route}</span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            {title}
          </h1>
          <p className="mt-1.5 text-[15px] text-[#737373]">{description}</p>
        </div>

        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors shrink-0"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-[#e5e5e5] bg-white p-6">
        <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
          Workspace Preview
        </p>
        <p className="mt-2 text-[15px] text-[#525252]">
          This workspace view is connected to the navigation shell and ready for full interactive features.
        </p>
      </div>
    </section>
  );
}
