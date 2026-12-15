"use client";

import { ArrowRight, ArrowUpRight, BookOpen, Terminal } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { ArchitectureDiagram } from "./architecture-diagram";
import { LANDING_CONTAINER } from "./section";

export type HeroLocale = "en-US" | "zh-CN";

export type HeroProps = {
  className?: string;
  locale?: HeroLocale;
};

type HeroCopy = {
  eyebrow: string;
  description: string;
  getStarted: string;
  quickStart: string;
  docs: string;
};

const HERO_COPY: Record<HeroLocale, HeroCopy> = {
  "en-US": {
    eyebrow: "UNIVERSITY OF THE CORDILLERAS · SUPERAGENT HARNESS",
    description:
      "An internally hosted UC Research & Innovation SuperAgent platform built on DeerFlow 2.0 — empowering faculty, researchers, and students with long-horizon research, automated paper & proposal drafting, local vLLM models, and isolated sandbox execution.",
    getStarted: "Launch UC-Flow Workspace",
    quickStart: "Agents & Skills Builder",
    docs: "vLLM Model Settings",
  },
  "zh-CN": {
    eyebrow: "科迪勒拉大学 · 科研创新超级智能体平台",
    description:
      "基于 DeerFlow 2.0 架构为科迪勒拉大学（UC）打造的本地化研究智能体平台，支持长周期文献综述、论文与项目申报书生成、本地 vLLM 模型路由与隔离沙箱执行。",
    getStarted: "进入 UC-Flow 工作台",
    quickStart: "智能体与技能构建器",
    docs: "vLLM 模型配置",
  },
};

const HERO_PILL =
  "group focus-visible:ring-ring/50 inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-[var(--df-border)] bg-[var(--df-panel)] px-3.5 text-xs font-medium whitespace-nowrap text-[var(--df-text-soft)] transition-colors duration-150 hover:border-[var(--df-accent)] hover:text-[var(--df-ink)] focus-visible:ring-2 focus-visible:outline-none";

const HERO_PILL_COUNT =
  "font-mono font-semibold text-[var(--df-ink)] tabular-nums transition-colors group-hover:text-[var(--df-accent)]";

export function Hero({ className, locale = "en-US" }: HeroProps) {
  const copy = HERO_COPY[locale];

  return (
    <section
      className={cn(
        "relative flex w-full flex-col justify-center overflow-x-clip bg-[var(--df-bg)] pt-[calc(var(--df-header-height,100px)+2.5rem)] pb-16 text-[var(--df-ink)] sm:pb-24",
        className,
      )}
    >
      {/* Subtle 24px architectural dot-matrix canvas with soft radial fade */}
      <div
        aria-hidden="true"
        className="landing-dot-bg pointer-events-none absolute inset-0 z-0 [background-image:radial-gradient(var(--df-dot,rgba(11,74,35,0.12))_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_78%_72%_at_50%_42%,#000_45%,transparent_100%)] [background-size:24px_24px]"
      />

      <div className={cn(LANDING_CONTAINER, "relative z-10")}>
        <div className="grid grid-cols-1 items-center gap-12 xl:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
          {/* Left column: UC editorial positioning & entry CTAs */}
          <div className="flex max-w-2xl min-w-0 flex-col items-start text-left xl:max-w-none">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--uc-gold)]/55 bg-[var(--df-panel)] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--df-accent)] uppercase shadow-[0_1px_2px_var(--df-shadow)]">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full bg-[var(--uc-gold)]"
              />
              <span className="truncate">{copy.eyebrow}</span>
            </div>

            <h1
              className={cn(
                "font-landing-serif mt-5 text-[2.4rem] font-semibold tracking-[-0.02em] text-[var(--df-ink)] sm:text-[3.1rem] xl:text-[3.65rem]",
                locale === "zh-CN"
                  ? "leading-[1.16]"
                  : "leading-[1.06] text-balance",
              )}
            >
              {locale === "zh-CN" ? (
                <>
                  <span>UC-Flow：</span>
                  <span className="inline-block text-[var(--df-accent)]">
                    科迪勒拉大学科研智能体平台
                  </span>
                </>
              ) : (
                <>
                  UC-Flow: Institutional{" "}
                  <em className="text-[var(--df-accent)] italic">SuperAgent</em>{" "}
                  for Research.
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-[var(--df-muted-fg)] sm:text-base sm:leading-7">
              {copy.description}
            </p>

            {/* Primary & secondary action cluster */}
            <div className="mt-8 grid w-full grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
              <Link
                href="/workspace"
                className="focus-visible:ring-ring/50 col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--df-cta)] px-5 text-sm font-medium whitespace-nowrap text-[var(--df-cta-fg)] shadow-[0_6px_18px_-6px_color-mix(in_srgb,var(--df-cta)_65%,transparent)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--df-cta-hover)] focus-visible:ring-2 focus-visible:outline-none sm:px-6"
              >
                <span>{copy.getStarted}</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/workspace/agents"
                className="focus-visible:ring-ring/50 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--df-border-strong)] bg-[var(--df-panel)]/90 px-4 text-sm font-medium whitespace-nowrap text-[var(--df-ink)] transition-colors duration-150 hover:border-[var(--df-accent)] hover:bg-[var(--df-accent-soft)] hover:text-[var(--df-accent)] focus-visible:ring-2 focus-visible:outline-none sm:px-5"
              >
                <Terminal className="size-4 shrink-0" aria-hidden="true" />
                <span>{copy.quickStart}</span>
              </Link>

              <Link
                href="/workspace/chats/new?settings=models"
                className="focus-visible:ring-ring/50 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--df-border-strong)] bg-[var(--df-panel)]/90 px-4 text-sm font-medium whitespace-nowrap text-[var(--df-ink)] transition-colors duration-150 hover:border-[var(--df-accent)] hover:bg-[var(--df-accent-soft)] hover:text-[var(--df-accent)] focus-visible:ring-2 focus-visible:outline-none sm:px-5"
              >
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                <span>{copy.docs}</span>
              </Link>
            </div>

            {/* UC Institutional Capabilities Strip */}
            <div className="mt-8 flex w-full flex-wrap items-center gap-2.5 border-t border-[var(--df-border)] pt-6">
              <Link
                href="/workspace/chats/uc-thread-cordillera-agri"
                className={HERO_PILL}
              >
                <span className="size-2 rounded-full bg-[var(--uc-green)] dark:bg-[var(--uc-green-strong)]" />
                <span className={HERO_PILL_COUNT}>vLLM</span>
                <span>On-Premise UC GPU Ready</span>
              </Link>

              <Link
                href="/workspace/capabilities?tab=skills"
                className={HERO_PILL}
              >
                <span className="size-2 rounded-full bg-[var(--uc-gold)]" />
                <span className={HERO_PILL_COUNT}>SKILL.md</span>
                <span>No-Code Agents &amp; Skills Studio</span>
              </Link>

              <a
                href="https://www.uc-bcf.edu.ph/"
                target="_blank"
                rel="noopener noreferrer"
                className={HERO_PILL}
              >
                <span>University of the Cordilleras</span>
                <ArrowUpRight
                  className="size-3.5 shrink-0 opacity-70"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Right column: Interactive 3-tier Agent Harness Blueprint */}
          <div className="w-full min-w-0">
            <ArchitectureDiagram locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
