"use client";

import { DEFAULT_LOCALE, type Locale } from "@/core/i18n/locale";

import ProgressiveSkillsAnimation from "../progressive-skills-animation";
import { Section } from "../section";

type SkillsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
};

const SKILLS_COPY: Record<Locale, SkillsCopy> = {
  "en-US": {
    eyebrow: "No-Code Markdown Skills",
    title: "UC Agent Skills Studio",
    subtitle:
      "UC-Flow scans lightweight SKILL.md manifests up front and loads full institutional instructions — CHED proposals, APA 7th citation checks, and Cordillera data plotters — only when a research task matches.",
  },
  "zh-CN": {
    eyebrow: "渐进式上下文",
    title: "UC 智能体技能工坊（Agent Skills）",
    subtitle:
      "UC-Flow 启动时仅读取轻量级技能清单，仅在研究任务匹配时按需加载完整 Markdown 指令与脚本，支持教研人员无代码构建与发布新能力。",
  },
};

export function SkillsSection({
  className,
  locale = DEFAULT_LOCALE,
}: {
  className?: string;
  locale?: Locale;
}) {
  const copy = SKILLS_COPY[locale] ?? SKILLS_COPY["en-US"];

  return (
    <Section
      id="skills"
      index="02"
      variant="default"
      className={className}
      eyebrow={copy.eyebrow}
      title={copy.title}
      subtitle={copy.subtitle}
    >
      <ProgressiveSkillsAnimation locale={locale} />
    </Section>
  );
}
