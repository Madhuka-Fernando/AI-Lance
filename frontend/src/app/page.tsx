"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Cpu,
  Eye,
  MessageSquareCode,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { DomainCategory } from "@/types";

interface DomainCard {
  name: DomainCategory;
  description: string;
  icon: LucideIcon;
}

const AI_DOMAINS: DomainCard[] = [
  {
    name: "Machine Learning",
    description:
      "Tabular forecasting, fraud scoring, and reproducible MLOps pipelines engineered for production.",
    icon: Cpu,
  },
  {
    name: "Deep Learning",
    description:
      "Custom neural architectures, PyTorch distributed training, and quantized inference models.",
    icon: Brain,
  },
  {
    name: "NLP",
    description:
      "Multilingual transformers, clinical and legal entity extraction, and semantic document search.",
    icon: MessageSquareCode,
  },
  {
    name: "Computer Vision",
    description:
      "Real-time defect inspection, medical imaging segmentation, and edge object detection.",
    icon: Eye,
  },
  {
    name: "Generative AI",
    description:
      "Citation-grounded RAG systems, LoRA fine-tuning, and deterministic LLM evaluation harnesses.",
    icon: Sparkles,
  },
  {
    name: "Data Analytics",
    description:
      "Normalized SQL data warehouses, demand forecasting, and executive KPI reporting layers.",
    icon: BarChart3,
  },
];

export default function HomePage() {
  const { freelancers } = useRole();
  const { aiSkills, projects } = usePlatform();
  const openProjectsCount = projects.filter((p) => p.ProjectStatus === "Open").length;

  return (
    <div className="bg-white text-black">
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] text-xs font-mono text-[#525252] mb-6">
          <span>{openProjectsCount} open AI projects available</span>
        </div>

        <h1 className="font-[family-name:var(--font-display)] text-[36px] font-semibold leading-[1.15] tracking-[-0.02em] text-black">
          Hire specialized AI engineers for production systems.
        </h1>

        <p className="mt-4 text-[15px] leading-[1.6] text-[#737373] max-w-2xl mx-auto">
          AI-Lance connects engineering organizations with vetted freelancers across Machine Learning,
          NLP, Computer Vision, Generative AI, and Data Analytics—backed by transparent proposals,
          assignments, and milestone payments.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/client/projects/new"
            className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors"
          >
            <span>Post an AI Project</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors"
          >
            Join as Freelancer
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#e5e5e5] pt-8 text-left sm:text-center">
          <div>
            <p className="font-mono text-lg font-medium text-black">{projects.length}</p>
            <p className="text-xs text-[#737373] mt-0.5">Active &amp; Completed Projects</p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-black">{freelancers.length}</p>
            <p className="text-xs text-[#737373] mt-0.5">Verified AI Engineers</p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-black">{aiSkills.length}</p>
            <p className="text-xs text-[#737373] mt-0.5">Indexed AI Skills</p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-[#e5e5e5]">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              AI Domains
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-[1.3] text-black">
              Browse technical disciplines
            </h2>
          </div>
          <Link
            href="/freelancer/projects"
            className="text-sm font-medium text-black hover:underline inline-flex items-center gap-1"
          >
            <span>Explore open projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {AI_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            const domainSkills = aiSkills.filter((s) => s.DomainCategory === domain.name);
            return (
              <div
                key={domain.name}
                className="rounded-xl border border-[#e5e5e5] bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="h-9 w-9 rounded-full bg-[#fafafa] border border-[#e5e5e5] flex items-center justify-center text-black mb-4">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-[16px] font-medium text-black">{domain.name}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.45] text-[#737373]">
                    {domain.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {domainSkills.map((skill) => (
                    <span
                      key={skill.SkillID}
                      className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e5e5e5] font-mono text-[13px] text-black"
                    >
                      {skill.SkillName}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pt-4 pb-20">
        <div className="rounded-xl bg-[#171717] text-white px-8 py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-mono uppercase tracking-wider text-white/70">
              Start Building
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-white">
              Scope your next AI deliverable with verified engineers.
            </h2>
            <p className="mt-2 text-[15px] text-white/70">
              Sign in with your account or register to start posting AI projects, submitting
              proposals, and tracking milestone payments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-white text-black text-sm font-medium hover:bg-[#fafafa] transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
