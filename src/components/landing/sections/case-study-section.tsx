import {
  ArrowRight,
  BarChart3,
  Bot,
  Cpu,
  FileSpreadsheet,
  FileText,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";

import { DEFAULT_LOCALE, type Locale } from "@/core/i18n/locale";

import { Section } from "../section";

type CaseStudyItem = {
  id: string;
  href: string;
  category: string;
  deliverables: string[];
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
};

const UC_CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "cordillera-agri",
    href: "/workspace/chats/uc-thread-cordillera-agri",
    category: "Long-Horizon Research",
    deliverables: ["Markdown", "PDF", "Data Plot"],
    title: "Benguet Highland Vegetable Yield & Climate Resilience (2020–2026)",
    description:
      "Three parallel sub-agents synthesize DA-CAR crop series, run Python sandbox correlations, and ship an APA 7th report, PDF brief, and UC-branded plot.",
    icon: BarChart3,
  },
  {
    id: "ched-proposal",
    href: "/workspace/chats/uc-thread-ched-proposal",
    category: "Grant Proposal",
    deliverables: ["Markdown", "PDF", "SKILL.md"],
    title: "CHED IDIG Proposal: AI Early Landslide Warning for Cordillera Roads",
    description:
      "Uses the custom uc-ched-proposal Markdown skill on local DeepSeek-R1 vLLM to generate a complete rationale, sensor plan, and PHP 2.1M line-item budget.",
    icon: FileText,
  },
  {
    id: "vllm-benchmark",
    href: "/workspace/chats/uc-thread-vllm-benchmark",
    category: "Local vLLM",
    deliverables: ["Markdown", "PDF", "Data Plot"],
    title: "UC On-Premise vLLM Node Benchmark (Qwen 2.5 vs DeepSeek-R1)",
    description:
      "Benchmarks campus A100 vLLM throughput, TTFT latency, and zero-egress privacy against external cloud APIs for graduate thesis workflows.",
    icon: Cpu,
  },
  {
    id: "agents-builder",
    href: "/workspace/agents",
    category: "Agents Builder",
    deliverables: ["No-Code", "Published"],
    title: "Departmental Sub-Agent Library for UC Colleges",
    description:
      "Browse, customize, and publish no-code sub-agents tailored for UC Graduate School, CITCS Analytics Lab, and the Research & Innovation Center.",
    icon: Bot,
  },
  {
    id: "skills-studio",
    href: "/workspace/capabilities?tab=skills",
    category: "Skills Studio",
    deliverables: ["SKILL.md", "Live Preview"],
    title: "Custom Markdown Skills Studio for Faculty & Students",
    description:
      "Author and publish reusable SKILL.md workflows — APA 7th citation validators, CHED grant templates, and Cordillera chart standards — without writing code.",
    icon: Sparkles,
  },
  {
    id: "new-research",
    href: "/workspace/chats/new",
    category: "Interactive Sandbox",
    deliverables: ["Live Stream", "Deliverables"],
    title: "Launch a Live Simulated Research Session Now",
    description:
      "Submit any academic topic in UC-Flow to watch parallel sub-agents spawn, execute sandbox scripts, and populate live Markdown, PDF, and plot tabs.",
    icon: FileSpreadsheet,
  },
];

export function CaseStudySection({
  className,
  locale = DEFAULT_LOCALE,
}: {
  className?: string;
  locale?: Locale;
}) {
  const isZh = locale === "zh-CN";

  return (
    <Section
      id="case-studies"
      index="01"
      variant="soft"
      className={className}
      eyebrow={isZh ? "科研示范案例" : "UC Research Showcases"}
      title={isZh ? "科迪勒拉大学科研场景示例" : "Interactive UC Research Workflows"}
      subtitle={
        isZh
          ? "直接打开真实的 UC-Flow 研究会话，体验并行子智能体、本地 vLLM 与 Markdown / PDF / 图表即时预览。"
          : "Open live interactive UC-Flow sessions showing how parallel sub-agents plan, execute sandboxed Python analyses, and deliver formatted Markdown, PDF, and plot artifacts."
      }
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {UC_CASE_STUDIES.map((caseStudy, idx) => {
          const Icon = caseStudy.icon;
          return (
            <Link
              key={caseStudy.id}
              href={caseStudy.href}
              className="group focus-visible:ring-ring/50 block h-full min-w-0 rounded-xl focus-visible:ring-2 focus-visible:outline-none"
            >
              <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--df-border)] bg-[var(--df-panel)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--df-accent)]/60 group-hover:shadow-[0_12px_30px_var(--df-shadow)] motion-reduce:transform-none">
                <div className="relative flex h-36 w-full flex-col justify-between overflow-hidden border-b border-[var(--df-border)] bg-gradient-to-br from-[#0b4a23] via-[#105c2e] to-[#083619] p-5 text-white">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-[var(--uc-gold)]/20 blur-2xl"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[var(--uc-gold)] backdrop-blur-sm">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-white/70 tabular-nums">
                      UC-{String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="relative flex flex-wrap gap-1.5">
                    {caseStudy.deliverables.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-[var(--uc-gold)]/45 bg-black/25 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#f7df8b]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[var(--df-accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--df-accent)] uppercase">
                      {caseStudy.category}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base leading-snug font-semibold text-[var(--df-ink)] transition-colors duration-150 group-hover:text-[var(--df-accent)] sm:text-lg">
                    {caseStudy.title}
                  </h3>

                  <p className="mt-2 mb-5 line-clamp-3 text-sm leading-6 text-[var(--df-muted-fg)]">
                    {caseStudy.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-[var(--df-border-soft)] pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--df-accent)]">
                      <span>{isZh ? "打开会话" : "Open in Workspace"}</span>
                      <ArrowRight
                        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}
