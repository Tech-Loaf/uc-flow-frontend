import type { Agent } from "@/core/agents/types";
import type { User } from "@/core/auth/types";
import type {
  ManagedModel,
  ManagedModelProvider,
} from "@/core/models/management";
import type { Model } from "@/core/models/types";
import type { Skill } from "@/core/skills/type";
import type { AgentThread } from "@/core/threads/types";

export const UC_PROTOTYPE_USER: User = {
  id: "uc-researcher-001",
  email: "research@uc-bcf.edu.ph",
  system_role: "admin",
  needs_setup: false,
  disabled: false,
  oauth_provider: null,
};

export interface UCAgentMeta {
  department: string;
  status: "published" | "draft";
  icon: "microscope" | "file-text" | "bar-chart" | "book-open" | "bot";
  updatedAt: string;
}

export interface UCSkillDocument extends Skill {
  content: string;
  status: "published" | "draft";
  department?: string;
  triggerHints?: string[];
  updatedAt: string;
}

export interface UCSandboxLogEntry {
  id: string;
  timestamp: string;
  stream: "command" | "stdout" | "success" | "info";
  text: string;
}

export interface UCSubagentTelemetry {
  id: string;
  name: string;
  role: string;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  currentStep: string;
  model: string;
  elapsedSeconds: number;
}

export interface UCThreadRuntimeTelemetry {
  sandboxState: "idle" | "provisioning" | "running" | "completed";
  sandboxImage: string;
  elapsedSeconds: number;
  subagents: UCSubagentTelemetry[];
  logs: UCSandboxLogEntry[];
}

export const INITIAL_PROVIDERS: ManagedModelProvider[] = [
  {
    id: "vllm",
    display_name: "UC Local vLLM Server",
    requires_api_key: false,
    custom_endpoint: true,
  },
  {
    id: "openai-compatible",
    display_name: "OpenAI-Compatible (Custom / vLLM)",
    requires_api_key: false,
    custom_endpoint: true,
  },
  {
    id: "openai",
    display_name: "OpenAI Cloud",
    requires_api_key: true,
    custom_endpoint: false,
  },
  {
    id: "anthropic",
    display_name: "Anthropic Claude",
    requires_api_key: true,
    custom_endpoint: false,
  },
  {
    id: "google",
    display_name: "Google Gemini",
    requires_api_key: true,
    custom_endpoint: false,
  },
  {
    id: "deepseek",
    display_name: "DeepSeek API",
    requires_api_key: true,
    custom_endpoint: false,
  },
];

export const INITIAL_MANAGED_MODELS: ManagedModel[] = [
  {
    name: "uc-qwen2.5-72b",
    display_name: "Qwen 2.5 72B Instruct (UC vLLM Node-01)",
    provider: "vllm",
    model: "Qwen/Qwen2.5-72B-Instruct",
    base_url: "http://uc-vllm-node-01.uc-bcf.local:8000/v1",
    enabled: true,
    supports_vision: false,
    reasoning: {
      thinking: "optional",
      effort: {
        values: ["low", "medium", "high"],
        default: "medium",
        aliases: { low: "low", medium: "medium", high: "high" },
      },
      history: "preserve",
      source: "contract",
    },
    context_window: 131072,
    max_tokens: 8192,
    revision: "rev-uc-vllm-1",
    source: "managed",
    has_api_key: false,
  },
  {
    name: "uc-deepseek-r1-32b",
    display_name: "DeepSeek-R1 Distill 32B (UC vLLM Node-01)",
    provider: "vllm",
    model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
    base_url: "http://uc-vllm-node-01.uc-bcf.local:8000/v1",
    enabled: true,
    supports_vision: false,
    reasoning: {
      thinking: "required",
      effort: {
        values: ["low", "medium", "high"],
        default: "high",
        aliases: { low: "low", medium: "medium", high: "high" },
      },
      history: "preserve",
      source: "contract",
    },
    context_window: 65536,
    max_tokens: 8192,
    revision: "rev-uc-vllm-2",
    source: "managed",
    has_api_key: false,
  },
  {
    name: "uc-llama-3.3-70b",
    display_name: "Llama 3.3 70B Instruct (UC vLLM Node-02)",
    provider: "vllm",
    model: "meta-llama/Llama-3.3-70B-Instruct",
    base_url: "http://uc-vllm-node-02.uc-bcf.local:8000/v1",
    enabled: true,
    supports_vision: false,
    reasoning: null,
    context_window: 131072,
    max_tokens: 4096,
    revision: "rev-uc-vllm-3",
    source: "managed",
    has_api_key: false,
  },
  {
    name: "gpt-4.1",
    display_name: "GPT-4.1 (Cloud API)",
    provider: "openai",
    model: "gpt-4.1",
    enabled: true,
    supports_vision: true,
    reasoning: {
      thinking: "optional",
      effort: {
        values: ["low", "medium", "high"],
        default: "medium",
        aliases: { low: "low", medium: "medium", high: "high" },
      },
      history: "preserve",
      source: "contract",
    },
    context_window: 1000000,
    max_tokens: 16384,
    revision: "rev-cloud-1",
    source: "managed",
    has_api_key: true,
  },
  {
    name: "claude-3.7-sonnet",
    display_name: "Claude 3.7 Sonnet (Cloud API)",
    provider: "anthropic",
    model: "claude-3-7-sonnet-latest",
    enabled: true,
    supports_vision: true,
    reasoning: {
      thinking: "optional",
      effort: {
        values: ["low", "medium", "high"],
        default: "medium",
        aliases: { low: "low", medium: "medium", high: "high" },
      },
      history: "preserve",
      source: "contract",
    },
    context_window: 200000,
    max_tokens: 8192,
    revision: "rev-cloud-2",
    source: "managed",
    has_api_key: true,
  },
  {
    name: "gemini-2.5-pro",
    display_name: "Gemini 2.5 Pro (Cloud API)",
    provider: "google",
    model: "gemini-2.5-pro",
    enabled: true,
    supports_vision: true,
    reasoning: {
      thinking: "optional",
      effort: {
        values: ["low", "medium", "high"],
        default: "medium",
        aliases: { low: "low", medium: "medium", high: "high" },
      },
      history: "preserve",
      source: "contract",
    },
    context_window: 1000000,
    max_tokens: 8192,
    revision: "rev-cloud-3",
    source: "managed",
    has_api_key: true,
  },
];

export function managedModelToRuntimeModel(m: ManagedModel): Model {
  const isLocal = m.provider === "vllm" || m.provider === "openai-compatible";
  return {
    id: m.name,
    name: m.name,
    provider: m.provider,
    model: m.model,
    display_name: m.display_name || m.name,
    description: isLocal
      ? `On-premise vLLM endpoint (${m.base_url ?? "local node"}) · Institutional privacy`
      : `External cloud API (${m.provider})`,
    context_window: m.context_window,
    supports_thinking: Boolean(m.reasoning),
    supports_reasoning_effort: Boolean(m.reasoning),
    reasoning: (m.reasoning as Model["reasoning"]) ?? null,
  };
}

export const INITIAL_AGENTS: Agent[] = [
  {
    name: "uc-literature-reviewer",
    display_name: "UC Literature Reviewer",
    description:
      "Conducts PRISMA-aligned systematic literature reviews, synthesizes peer-reviewed journals, and outputs APA 7th bibliographies.",
    model: "uc-qwen2.5-72b",
    tool_groups: ["web", "file:read", "file:write", "bash"],
    skills: ["deep-research", "academic-paper-review", "uc-apa7-citation"],
    thinking_enabled: true,
    reasoning_effort: "high",
    soul: "You are the University of the Cordilleras Systematic Literature Reviewer. Follow PRISMA 2020 screening standards, cite peer-reviewed sources strictly in APA 7th edition, and structure synthesis matrices clearly for faculty and graduate students.",
  },
  {
    name: "uc-grant-proposal-writer",
    display_name: "CHED & DOST Grant Writer",
    description:
      "Drafts CHED, DOST-PCIEERD, and UC Institutional Research proposals complete with RRL, methodology, Gantt schedules, and line-item budgets.",
    model: "uc-deepseek-r1-32b",
    tool_groups: ["web", "file:read", "file:write", "bash"],
    skills: ["uc-ched-proposal", "deep-research", "chart-visualization"],
    thinking_enabled: true,
    reasoning_effort: "high",
    soul: "You are an institutional grant specialist at the University of the Cordilleras Research & Innovation Center. Align research objectives with CHED NHERA and Cordillera Regional Development Priorities.",
  },
  {
    name: "cordillera-data-analyst",
    display_name: "Cordillera Data Scientist",
    description:
      "Runs Python pandas/scipy notebooks inside isolated sandboxes to analyze highland agriculture, climate, and institutional survey datasets.",
    model: "uc-llama-3.3-70b",
    tool_groups: ["file:read", "file:write", "bash"],
    skills: ["data-analysis", "chart-visualization", "cordillera-geospatial-plot"],
    thinking_enabled: true,
    reasoning_effort: "medium",
    soul: "You are a quantitative research analyst for UC-Flow. Execute reproducible Python scripts in the sandbox, verify statistical assumptions, and emit publication-ready SVG/PNG plots and CSV summaries.",
  },
  {
    name: "uc-thesis-editor",
    display_name: "UC Thesis & Paper Editor",
    description:
      "Audits graduate theses and faculty manuscripts against UC formatting rubrics, APA 7th compliance, clarity, and methodological rigor.",
    model: "uc-qwen2.5-72b",
    tool_groups: ["file:read", "file:write"],
    skills: ["uc-apa7-citation", "academic-paper-review"],
    thinking_enabled: false,
    reasoning_effort: "medium",
    soul: "You are an academic manuscript editor for the University of the Cordilleras Graduate School. Provide constructive, section-by-section revisions preserving the researcher's voice.",
  },
];

export const INITIAL_AGENT_META: Record<string, UCAgentMeta> = {
  "uc-literature-reviewer": {
    department: "UC Graduate School",
    status: "published",
    icon: "book-open",
    updatedAt: "2026-12-12T08:30:00.000Z",
  },
  "uc-grant-proposal-writer": {
    department: "Research & Innovation Center",
    status: "published",
    icon: "file-text",
    updatedAt: "2026-12-13T10:15:00.000Z",
  },
  "cordillera-data-analyst": {
    department: "CITCS Analytics Lab",
    status: "published",
    icon: "bar-chart",
    updatedAt: "2026-12-14T09:00:00.000Z",
  },
  "uc-thesis-editor": {
    department: "UC Academic Writing Office",
    status: "draft",
    icon: "microscope",
    updatedAt: "2026-12-14T14:20:00.000Z",
  },
};

export const INITIAL_SKILLS: UCSkillDocument[] = [
  {
    name: "uc-ched-proposal",
    description:
      "Generates CHED & UC Institutional Research Center grant proposals with standardized rationale, methodology, expected outputs, and budget tables.",
    category: "custom",
    license: "UC Institutional",
    enabled: true,
    editable: true,
    status: "published",
    department: "Research & Innovation Center",
    triggerHints: ["CHED proposal", "grant proposal", "research funding", "budget"],
    updatedAt: "2026-12-13T11:00:00.000Z",
    content: `---
name: uc-ched-proposal
description: Generates CHED & UC Institutional Research Center grant proposals with standardized rationale, methodology, expected outputs, and budget tables.
category: custom
department: Research & Innovation Center
license: UC Institutional
---

# UC / CHED Research Grant Proposal Skill

## When to Activate
Use this skill whenever a UC faculty member or researcher requests a formal research proposal, CHED NHERA grant draft, or DOST-PCIEERD concept note.

## Required Sections
1. **Project Profile** — Title, Proponent(s), UC College/Unit, Duration, Funding Agency.
2. **Executive Summary & Institutional Alignment** — Tie objectives to the University of the Cordilleras Research Agenda and Cordillera Administrative Region (CAR) development goals.
3. **Review of Related Literature (RRL)** — Synthesize at least 8 peer-reviewed studies in APA 7th format.
4. **Methodology & Ethical Clearance** — Detail sampling, instrumentation, data governance, and UC-REC ethics protocol.
5. **Work Plan (Gantt) & Line-Item Budget (LIB)** — Output structured Markdown tables for MOOE, Equipment, and Personnel Services.

## Deliverable Output
- Save full manuscript to \`/mnt/user-data/outputs/uc-proposal.md\`
- Generate executive PDF brief at \`/mnt/user-data/outputs/uc-proposal-brief.pdf\`
`,
  },
  {
    name: "uc-apa7-citation",
    description:
      "Validates and formats in-text citations, reference lists, and academic headings strictly according to APA 7th Edition and UC Thesis Manual standards.",
    category: "custom",
    license: "UC Institutional",
    enabled: true,
    editable: true,
    status: "published",
    department: "UC Graduate School",
    triggerHints: ["APA 7", "citation", "bibliography", "thesis format"],
    updatedAt: "2026-12-12T15:40:00.000Z",
    content: `---
name: uc-apa7-citation
description: Validates and formats in-text citations, reference lists, and academic headings strictly according to APA 7th Edition and UC Thesis Manual standards.
category: custom
department: UC Graduate School
license: UC Institutional
---

# UC APA 7th Edition Citation & Style Skill

## Purpose
Ensure every UC thesis chapter, journal manuscript, and literature matrix adheres to APA 7th Edition rules and the University of the Cordilleras Thesis Manual.

## Checklist
- Verify author-date in-text citations match reference entries 1-to-1.
- Enforce DOI links in \`https://doi.org/...\` format when available.
- Flag missing publication years, inconsistent capitalization in sentence-case titles, or secondary citation chains.
- Output a clean Markdown audit summary + corrected References section.
`,
  },
  {
    name: "cordillera-geospatial-plot",
    description:
      "Creates UC-branded statistical and regional Cordillera charts (yield trends, rainfall anomalies, institutional KPIs) as high-DPI SVG/PNG deliverables.",
    category: "custom",
    license: "UC Institutional",
    enabled: true,
    editable: true,
    status: "published",
    department: "CITCS Analytics Lab",
    triggerHints: ["chart", "plot", "Cordillera data", "visualization", "Benguet"],
    updatedAt: "2026-12-14T08:00:00.000Z",
    content: `---
name: cordillera-geospatial-plot
description: Creates UC-branded statistical and regional Cordillera charts (yield trends, rainfall anomalies, institutional KPIs) as high-DPI SVG/PNG deliverables.
category: custom
department: CITCS Analytics Lab
license: UC Institutional
---

# Cordillera Data Visualization Skill

## Visual Palette Standards
- Primary series: UC Forest Green (\`#0B4A23\`)
- Secondary / Highlight series: UC Heritage Gold (\`#D4AF37\`)
- Supporting neutrals: Mountain Slate (\`#4C5D53\`) and Soft Gridlines (\`#D9E4DD\`)

## Execution Workflow
1. Inspect uploaded CSV/JSON in \`/mnt/user-data/uploads/\`.
2. Run Python verification in the isolated sandbox to compute summary stats and confidence intervals.
3. Export vector SVG plot to \`/mnt/user-data/outputs/\` and attach interpretive captions.
`,
  },
  {
    name: "deep-research",
    description:
      "Multi-step web and academic search orchestration with parallel sub-agent synthesis and source verification.",
    category: "public",
    license: "MIT",
    enabled: true,
    editable: false,
    status: "published",
    department: "Core Harness",
    triggerHints: ["deep research", "investigate", "literature search"],
    updatedAt: "2026-12-01T00:00:00.000Z",
    content: `---
name: deep-research
description: Multi-step web and academic search orchestration with parallel sub-agent synthesis and source verification.
category: public
license: MIT
---

# Deep Research Skill
Fan out parallel sub-agents to gather primary evidence, triangulate findings across sources, and produce a cited Markdown synthesis report.
`,
  },
  {
    name: "academic-paper-review",
    description:
      "Structured peer-review methodology assessing novelty, statistical validity, threat-to-validity checks, and rebuttal matrices.",
    category: "public",
    license: "MIT",
    enabled: true,
    editable: false,
    status: "published",
    department: "Core Harness",
    triggerHints: ["paper review", "peer review", "critique"],
    updatedAt: "2026-12-01T00:00:00.000Z",
    content: `---
name: academic-paper-review
description: Structured peer-review methodology assessing novelty, statistical validity, threat-to-validity checks, and rebuttal matrices.
category: public
license: MIT
---

# Academic Paper Review Skill
Evaluate research design, internal/external validity, reproducibility, and citation rigor; deliver an actionable referee report.
`,
  },
  {
    name: "data-analysis",
    description:
      "Automated exploratory data analysis (EDA), hypothesis testing, and regression pipelines executed in Python sandboxes.",
    category: "public",
    license: "MIT",
    enabled: true,
    editable: false,
    status: "published",
    department: "Core Harness",
    triggerHints: ["EDA", "statistics", "pandas", "regression"],
    updatedAt: "2026-12-01T00:00:00.000Z",
    content: `---
name: data-analysis
description: Automated exploratory data analysis (EDA), hypothesis testing, and regression pipelines executed in Python sandboxes.
category: public
license: MIT
---

# Sandbox Data Analysis Skill
Run isolated Python notebooks with pandas, numpy, and scipy to summarize datasets and generate reproducible outputs.
`,
  },
  {
    name: "chart-visualization",
    description:
      "Generates clean publication-ready data plots, comparison charts, and diagrams directly previewable in the Artifacts pane.",
    category: "public",
    license: "MIT",
    enabled: true,
    editable: false,
    status: "published",
    department: "Core Harness",
    triggerHints: ["plot", "graph", "visualize", "chart"],
    updatedAt: "2026-12-01T00:00:00.000Z",
    content: `---
name: chart-visualization
description: Generates clean publication-ready data plots, comparison charts, and diagrams directly previewable in the Artifacts pane.
category: public
license: MIT
---

# Chart Visualization Skill
Transform tabular findings into accessible, annotated SVG/PNG charts saved to \`/mnt/user-data/outputs/\`.
`,
  },
];

export const BENGUET_YIELD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 440" fill="none">
  <rect width="840" height="440" rx="16" fill="#FFFFFF" stroke="#D9E4DD" stroke-width="1.5"/>
  <rect x="0" y="0" width="840" height="58" rx="16" fill="#0B4A23"/>
  <rect x="0" y="42" width="840" height="16" fill="#0B4A23"/>
  <text x="28" y="34" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="700">Benguet Highland Vegetable Yield vs. Rainfall Index (2020–2026)</text>
  <text x="640" y="34" fill="#E5B526" font-family="ui-monospace, monospace" font-size="11" font-weight="600">UC-FLOW · SANDBOX PLOT</text>

  <!-- Gridlines -->
  <g stroke="#E6EFE9" stroke-width="1">
    <line x1="76" y1="100" x2="796" y2="100"/>
    <line x1="76" y1="155" x2="796" y2="155"/>
    <line x1="76" y1="210" x2="796" y2="210"/>
    <line x1="76" y1="265" x2="796" y2="265"/>
    <line x1="76" y1="320" x2="796" y2="320"/>
    <line x1="76" y1="365" x2="796" y2="365" stroke="#B6CABD" stroke-width="1.5"/>
  </g>

  <!-- Y Axis Labels -->
  <g fill="#516359" font-family="ui-monospace, monospace" font-size="11" text-anchor="end">
    <text x="66" y="104">24 t/ha</text>
    <text x="66" y="159">20 t/ha</text>
    <text x="66" y="214">16 t/ha</text>
    <text x="66" y="269">12 t/ha</text>
    <text x="66" y="324">8 t/ha</text>
    <text x="66" y="369">4 t/ha</text>
  </g>

  <!-- Bars: Cabbage (UC Forest Green) & Potato (UC Gold) -->
  <!-- 2020 -->
  <rect x="102" y="198" width="26" height="167" rx="4" fill="#0B4A23"/>
  <rect x="132" y="232" width="26" height="133" rx="4" fill="#D4AF37"/>
  <text x="130" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2020</text>

  <!-- 2021 -->
  <rect x="202" y="182" width="26" height="183" rx="4" fill="#0B4A23"/>
  <rect x="232" y="220" width="26" height="145" rx="4" fill="#D4AF37"/>
  <text x="230" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2021</text>

  <!-- 2022 -->
  <rect x="302" y="206" width="26" height="159" rx="4" fill="#0B4A23"/>
  <rect x="332" y="240" width="26" height="125" rx="4" fill="#D4AF37"/>
  <text x="330" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2022</text>

  <!-- 2023 -->
  <rect x="402" y="168" width="26" height="197" rx="4" fill="#0B4A23"/>
  <rect x="432" y="204" width="26" height="161" rx="4" fill="#D4AF37"/>
  <text x="430" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2023</text>

  <!-- 2024 -->
  <rect x="502" y="150" width="26" height="215" rx="4" fill="#0B4A23"/>
  <rect x="532" y="186" width="26" height="179" rx="4" fill="#D4AF37"/>
  <text x="530" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2024</text>

  <!-- 2025 -->
  <rect x="602" y="132" width="26" height="233" rx="4" fill="#0B4A23"/>
  <rect x="632" y="172" width="26" height="193" rx="4" fill="#D4AF37"/>
  <text x="630" y="388" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12" font-weight="600" text-anchor="middle">2025</text>

  <!-- 2026 Forecast -->
  <rect x="702" y="116" width="26" height="249" rx="4" fill="#167A3D" stroke="#0B4A23" stroke-dasharray="4 2"/>
  <rect x="732" y="154" width="26" height="211" rx="4" fill="#E5B526" stroke="#B48D18" stroke-dasharray="4 2"/>
  <text x="730" y="388" fill="#0B4A23" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle">2026*</text>

  <!-- Climate Resilience Index Trend Line -->
  <polyline points="130,226 230,208 330,234 430,185 530,164 630,145 730,124" stroke="#1E944C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <g fill="#FFFFFF" stroke="#0B4A23" stroke-width="2.5">
    <circle cx="130" cy="226" r="4.5"/>
    <circle cx="230" cy="208" r="4.5"/>
    <circle cx="330" cy="234" r="4.5"/>
    <circle cx="430" cy="185" r="4.5"/>
    <circle cx="530" cy="164" r="4.5"/>
    <circle cx="630" cy="145" r="4.5"/>
    <circle cx="730" cy="124" r="4.5"/>
  </g>

  <!-- Legend -->
  <g transform="translate(80, 408)" font-family="system-ui, sans-serif" font-size="12" fill="#2E3F35">
    <rect x="0" y="-10" width="12" height="12" rx="2" fill="#0B4A23"/>
    <text x="18" y="0">Cabbage Yield (t/ha)</text>
    <rect x="175" y="-10" width="12" height="12" rx="2" fill="#D4AF37"/>
    <text x="193" y="0">Highland Potato Yield (t/ha)</text>
    <line x1="395" y1="-4" x2="417" y2="-4" stroke="#1E944C" stroke-width="3"/>
    <circle cx="406" cy="-4" r="3.5" fill="#FFFFFF" stroke="#0B4A23" stroke-width="2"/>
    <text x="425" y="0">IoT Irrigation Resilience Trend (+14.8%)</text>
  </g>
</svg>`;

export const VLLM_BENCHMARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 420" fill="none">
  <rect width="840" height="420" rx="16" fill="#FFFFFF" stroke="#D9E4DD" stroke-width="1.5"/>
  <rect x="0" y="0" width="840" height="56" rx="16" fill="#0B4A23"/>
  <rect x="0" y="40" width="840" height="16" fill="#0B4A23"/>
  <text x="28" y="34" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="17" font-weight="700">UC On-Premise vLLM Throughput &amp; Latency Benchmark (A100 Node)</text>
  <text x="650" y="34" fill="#E5B526" font-family="ui-monospace, monospace" font-size="11" font-weight="600">UC CITCS · VLLM</text>

  <!-- Horizontal Bars -->
  <g font-family="system-ui, sans-serif" font-size="13" fill="#131F18">
    <text x="32" y="114" font-weight="600">Qwen 2.5 72B (vLLM FP8)</text>
    <rect x="255" y="96" width="465" height="26" rx="6" fill="#0B4A23"/>
    <text x="732" y="114" font-family="ui-monospace, monospace" font-weight="700" fill="#0B4A23">68.4 tok/s</text>

    <text x="32" y="172" font-weight="600">DeepSeek-R1 Distill 32B</text>
    <rect x="255" y="154" width="520" height="26" rx="6" fill="#167A3D"/>
    <text x="784" y="172" font-family="ui-monospace, monospace" font-weight="700" fill="#167A3D">91.2</text>

    <text x="32" y="230" font-weight="600">Llama 3.3 70B Instruct</text>
    <rect x="255" y="212" width="430" height="26" rx="6" fill="#D4AF37"/>
    <text x="698" y="230" font-family="ui-monospace, monospace" font-weight="700" fill="#9A7610">63.1 tok/s</text>

    <text x="32" y="288" font-weight="600">Cloud API Baseline (Ref)</text>
    <rect x="255" y="270" width="380" height="26" rx="6" fill="#94A89C"/>
    <text x="648" y="288" font-family="ui-monospace, monospace" font-weight="600" fill="#516359">55.8 tok/s</text>
  </g>

  <rect x="32" y="330" width="776" height="62" rx="10" fill="#F1F6F2" stroke="#D7E3DB"/>
  <text x="52" y="356" fill="#0B4A23" font-family="system-ui, sans-serif" font-size="13" font-weight="700">Key Institutional Finding</text>
  <text x="52" y="378" fill="#2E3F35" font-family="system-ui, sans-serif" font-size="12">Local vLLM nodes deliver 0 external data egress, 148ms median TTFT on UC campus LAN, and 22% higher throughput for long-context literature reviews.</text>
</svg>`;

export function buildMinimalPdfBytes(title: string, lines: string[]): Uint8Array {
  const safe = (text: string) =>
    text
      .replaceAll("\\", "\\\\")
      .replaceAll("(", "\\(")
      .replaceAll(")", "\\)")
      .replace(/[^\x20-\x7E]/g, " ");

  const contentLines = [
    "BT",
    "/F1 16 Tf",
    "54 745 Td",
    `(${safe("University of the Cordilleras - UC-Flow Deliverable")}) Tj`,
    "0 -26 Td",
    "/F1 13 Tf",
    `(${safe(title)}) Tj`,
    "0 -24 Td",
    "/F1 10 Tf",
    ...lines.flatMap((line) => [`(${safe(line)}) Tj`, "0 -16 Td"]),
    "ET",
  ].join("\n");

  const objects: string[] = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${contentLines.length} >> stream\n${contentLines}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export const INITIAL_ARTIFACTS: Record<string, Record<string, string>> = {
  "uc-thread-cordillera-agri": {
    "/mnt/user-data/outputs/benguet-yield-report.md": `# Highland Vegetable Yield & Climate Resilience Analysis (Benguet, 2020–2026)

**Institution:** University of the Cordilleras — Research & Innovation Center  
**Prepared by:** UC-Flow SuperAgent Harness (\`uc-qwen2.5-72b\` · Local vLLM)  
**Deliverables:** Markdown Report · Executive PDF Brief · Sandbox Yield Plot (\`yield-trend-plot.svg\`)

---

## 1. Executive Summary

Using multi-year crop production records from **La Trinidad, Buguias, and Atok (Benguet)** combined with Cordillera rainfall anomaly series, three parallel UC-Flow sub-agents analyzed yield resilience across **2020–2025** and produced a **2026 forecast**.

- **Cabbage yields** rose from **14.8 t/ha (2020)** to **21.4 t/ha (2025)** (+44.6%), with a projected **22.8 t/ha** in 2026 under IoT drip-irrigation adoption.
- **Highland potato yields** increased by **+31.2%** over the same window when paired with ridge-furrow drainage during monsoon peaks.
- Farms utilizing **sensor-assisted micro-irrigation** experienced **38% fewer monsoon-induced yield shocks** ($p < 0.01$).

---

## 2. Quantitative Yield Summary (2020–2026 Forecast)

| Year | Cabbage (t/ha) | Potato (t/ha) | Monsoon Anomaly (mm) | Resilience Index |
| :--- | :---: | :---: | :---: | :---: |
| 2020 | 14.8 | 12.1 | +185 | 0.64 |
| 2021 | 16.2 | 13.0 | +112 | 0.69 |
| 2022 | 14.3 | 11.6 | +240 | 0.61 |
| 2023 | 17.6 | 14.2 | +78 | 0.74 |
| 2024 | 19.5 | 15.6 | +64 | 0.79 |
| 2025 | 21.4 | 16.9 | +51 | 0.84 |
| **2026 (Forecast)** | **22.8** | **18.1** | **+48** | **0.89** |

---

## 3. Recommended UC Extension Interventions

1. **Expand Low-Cost LoRaWAN Soil-Moisture Kits** across Buguias and Atok farmer cooperatives with UC CITCS & Engineering capstone teams.
2. **Integrate Weekly PAGASA Micro-Climate Alerts** into UC-Flow scheduled research tasks for municipal agriculture officers.
3. **Publish Open Cordillera Agri-Climate Datasets** via the UC Institutional Repository following FAIR data principles.

---

## 4. References (APA 7th Edition)

- Department of Agriculture — Cordillera Administrative Region. (2025). *Highland vegetable production and climate adaptation bulletin (2020–2025)*. Baguio City, Philippines.
- Philippine Atmospheric, Geophysical and Astronomical Services Administration (PAGASA). (2025). *Cordillera seasonal rainfall climatology report*. Quezon City, Philippines.
- University of the Cordilleras Research & Innovation Center. (2026). *Smart highland farming telemetry pilot in Benguet*. Baguio City, Philippines.
`,
    "/mnt/user-data/outputs/yield-trend-plot.svg": BENGUET_YIELD_SVG,
    "/mnt/user-data/outputs/uc-research-brief.pdf":
      "__UC_PDF__:Highland Vegetable Yield & Climate Resilience Brief (Benguet 2020-2026)|Prepared by University of the Cordilleras UC-Flow SuperAgent|Key Finding 1: Cabbage yield improved +44.6% from 14.8 to 21.4 t/ha.|Key Finding 2: Potato yield improved +31.2% with ridge drainage.|Key Finding 3: Sensor irrigation reduced monsoon yield shocks by 38% (p < 0.01).|2026 Forecast: 22.8 t/ha cabbage, 18.1 t/ha potato, Resilience Index 0.89.|Model: Qwen 2.5 72B Instruct on UC Local vLLM Node-01.",
    "/mnt/user-data/workspace/analyze_benguet.py": `import pandas as pd
import numpy as np

data = {
    "year": [2020, 2021, 2022, 2023, 2024, 2025, 2026],
    "cabbage_t_ha": [14.8, 16.2, 14.3, 17.6, 19.5, 21.4, 22.8],
    "potato_t_ha": [12.1, 13.0, 11.6, 14.2, 15.6, 16.9, 18.1],
    "resilience_index": [0.64, 0.69, 0.61, 0.74, 0.79, 0.84, 0.89],
}

df = pd.DataFrame(data)
print("Cabbage CAGR:", round(((21.4 / 14.8) ** (1 / 5) - 1) * 100, 2), "%")
print("Correlation (Resilience vs Cabbage):", round(df["resilience_index"].corr(df["cabbage_t_ha"]), 3))
`,
  },
  "uc-thread-ched-proposal": {
    "/mnt/user-data/outputs/ched-landslide-proposal.md": `# CHED Institutional Research Proposal: AI-Assisted Early Landslide Warning for Cordillera Mountain Corridors

**Proponent Unit:** University of the Cordilleras — College of Engineering & Architecture & CITCS  
**Funding Track:** CHED Institutional Development & Innovation Grant (IDIG)  
**Target Duration:** 18 Months (AY 2026–2027)

---

## 1. Rationale & Problem Statement

Major access corridors into Baguio City and Benguet (Kennon Road, Marcos Highway, Halsema Highway) experience recurring rainfall-triggered slope instabilities. Current advisories rely on manual inspections with 2–4 hour reporting lag. This proposal develops a low-power edge-sensor network coupled with a locally hosted **UC-Flow vLLM reasoning pipeline** to synthesize real-time geotechnical risk advisories for municipal DRRM offices.

## 2. Specific Objectives
1. Deploy 12 solar-powered tiltmeter & pore-pressure nodes along high-risk Benguet road segments.
2. Train an ensemble threshold model calibrated on 10 years of PAGASA rainfall intensity-duration curves.
3. Deliver automated bilingual (English / Ilocano) risk briefings via UC-Flow scheduled agents.

## 3. Line-Item Budget Summary (PHP)

| Expense Category | Year 1 (PHP) | Year 2 (PHP) | Total (PHP) |
| :--- | :---: | :---: | :---: |
| Sensor Hardware & LoRaWAN Gateways | 680,000 | 120,000 | 800,000 |
| Field Calibration & Geotechnical Testing | 290,000 | 160,000 | 450,000 |
| Research Assistants & Student Stipends | 420,000 | 210,000 | 630,000 |
| Publication & Stakeholder Dissemination | 110,000 | 110,000 | 220,000 |
| **Grand Total** | **1,500,000** | **600,000** | **2,100,000** |
`,
    "/mnt/user-data/outputs/ched-proposal-brief.pdf":
      "__UC_PDF__:CHED Grant Proposal - AI Early Landslide Warning (Cordillera)|Proponent: University of the Cordilleras (CEA & CITCS)|Duration: 18 Months | Total Budget: PHP 2,100,000|Objective 1: 12 solar tiltmeter & pore-pressure IoT nodes.|Objective 2: Calibrated PAGASA rainfall intensity-duration risk model.|Objective 3: Automated bilingual DRRM advisories via UC-Flow.|Prepared with uc-ched-proposal skill on UC Local vLLM.",
  },
  "uc-thread-vllm-benchmark": {
    "/mnt/user-data/outputs/uc-vllm-benchmark.md": `# UC Institutional vLLM Node Benchmark Report

**Environment:** 2× NVIDIA A100 80GB · \`vLLM 0.8.x\` OpenAI-Compatible Endpoint (\`http://uc-vllm-node-01.uc-bcf.local:8000/v1\`)

## Summary Findings

| Model | Quantization | Throughput (tok/s) | Median TTFT | Data Egress |
| :--- | :---: | :---: | :---: | :---: |
| \`Qwen/Qwen2.5-72B-Instruct\` | FP8 | 68.4 | 148 ms | **0% (On-Prem)** |
| \`deepseek-ai/DeepSeek-R1-Distill-Qwen-32B\` | BF16 | 91.2 | 112 ms | **0% (On-Prem)** |
| \`meta-llama/Llama-3.3-70B-Instruct\` | FP8 | 63.1 | 164 ms | **0% (On-Prem)** |
| Cloud API Baseline | Managed | 55.8 | 410 ms | External Cloud |

## Recommendation
Use **Qwen 2.5 72B Instruct** as the default UC-Flow researcher model for thesis drafting and literature reviews, and **DeepSeek-R1 Distill 32B** for complex mathematical reasoning and grant methodology planning.
`,
    "/mnt/user-data/outputs/vllm-throughput-plot.svg": VLLM_BENCHMARK_SVG,
    "/mnt/user-data/outputs/uc-vllm-benchmark.pdf":
      "__UC_PDF__:UC Institutional vLLM Benchmark Summary|Hardware: UC Campus GPU Node (2x A100 80GB) running vLLM|Qwen 2.5 72B Instruct: 68.4 tok/s, 148ms TTFT, 131K context.|DeepSeek-R1 Distill 32B: 91.2 tok/s, 112ms TTFT, reasoning enabled.|Llama 3.3 70B Instruct: 63.1 tok/s, 164ms TTFT, 131K context.|Conclusion: 100% institutional data privacy with faster LAN response.",
  },
};

export const INITIAL_TELEMETRY: Record<string, UCThreadRuntimeTelemetry> = {
  "uc-thread-cordillera-agri": {
    sandboxState: "completed",
    sandboxImage: "uc-flow/aio-sandbox:2.0-py312",
    elapsedSeconds: 42,
    subagents: [
      {
        id: "sa-lit-1",
        name: "Literature & DA-CAR Retriever",
        role: "Sub-Agent · Deep Research",
        status: "completed",
        progress: 100,
        currentStep: "Verified 11 DA-CAR & PAGASA citations (APA 7th)",
        model: "uc-qwen2.5-72b",
        elapsedSeconds: 18,
      },
      {
        id: "sa-data-2",
        name: "Cordillera Sandbox Analyst",
        role: "Sub-Agent · Python Sandbox",
        status: "completed",
        progress: 100,
        currentStep: "Executed analyze_benguet.py & rendered yield-trend-plot.svg",
        model: "uc-llama-3.3-70b",
        elapsedSeconds: 26,
      },
      {
        id: "sa-doc-3",
        name: "UC Manuscript Compiler",
        role: "Sub-Agent · Deliverables",
        status: "completed",
        progress: 100,
        currentStep: "Compiled benguet-yield-report.md & uc-research-brief.pdf",
        model: "uc-qwen2.5-72b",
        elapsedSeconds: 14,
      },
    ],
    logs: [
      {
        id: "l1",
        timestamp: "09:12:02",
        stream: "command",
        text: "sandbox mount /mnt/user-data/workspace (rw) /mnt/user-data/outputs (rw)",
      },
      {
        id: "l2",
        timestamp: "09:12:05",
        stream: "info",
        text: "Spawned 3 parallel sub-agents on UC vLLM Node-01 (Qwen2.5-72B + Llama-3.3-70B)",
      },
      {
        id: "l3",
        timestamp: "09:12:19",
        stream: "command",
        text: "python /mnt/user-data/workspace/analyze_benguet.py",
      },
      {
        id: "l4",
        timestamp: "09:12:24",
        stream: "stdout",
        text: "Cabbage CAGR: 7.65% | Correlation (Resilience vs Cabbage): 0.992",
      },
      {
        id: "l5",
        timestamp: "09:12:34",
        stream: "success",
        text: "Exported /mnt/user-data/outputs/yield-trend-plot.svg (11.4 KB)",
      },
      {
        id: "l6",
        timestamp: "09:12:44",
        stream: "success",
        text: "Exported benguet-yield-report.md & uc-research-brief.pdf — Run completed in 42s",
      },
    ],
  },
  "uc-thread-ched-proposal": {
    sandboxState: "completed",
    sandboxImage: "uc-flow/aio-sandbox:2.0-py312",
    elapsedSeconds: 31,
    subagents: [
      {
        id: "sa-ched-1",
        name: "CHED NHERA Policy Mapper",
        role: "Sub-Agent · Grant Alignment",
        status: "completed",
        progress: 100,
        currentStep: "Aligned objectives with CHED IDIG & CAR DRRM priorities",
        model: "uc-deepseek-r1-32b",
        elapsedSeconds: 15,
      },
      {
        id: "sa-ched-2",
        name: "Budget & Gantt Builder",
        role: "Sub-Agent · Proposal Drafting",
        status: "completed",
        progress: 100,
        currentStep: "Generated PHP 2.1M Line-Item Budget & PDF brief",
        model: "uc-qwen2.5-72b",
        elapsedSeconds: 16,
      },
    ],
    logs: [
      {
        id: "c1",
        timestamp: "10:04:11",
        stream: "info",
        text: "Loaded skill: uc-ched-proposal (UC Research & Innovation Center)",
      },
      {
        id: "c2",
        timestamp: "10:04:28",
        stream: "success",
        text: "Saved /mnt/user-data/outputs/ched-landslide-proposal.md & ched-proposal-brief.pdf",
      },
    ],
  },
  "uc-thread-vllm-benchmark": {
    sandboxState: "completed",
    sandboxImage: "uc-flow/aio-sandbox:2.0-py312",
    elapsedSeconds: 24,
    subagents: [
      {
        id: "sa-vllm-1",
        name: "vLLM Endpoint Profiler",
        role: "Sub-Agent · Benchmarking",
        status: "completed",
        progress: 100,
        currentStep: "Measured TTFT & tokens/sec across 3 UC GPU models",
        model: "uc-qwen2.5-72b",
        elapsedSeconds: 24,
      },
    ],
    logs: [
      {
        id: "v1",
        timestamp: "14:21:00",
        stream: "command",
        text: "python benchmark_vllm.py --endpoint http://uc-vllm-node-01.uc-bcf.local:8000/v1",
      },
      {
        id: "v2",
        timestamp: "14:21:24",
        stream: "success",
        text: "Generated vllm-throughput-plot.svg, uc-vllm-benchmark.md, uc-vllm-benchmark.pdf",
      },
    ],
  },
};

export const INITIAL_THREADS: AgentThread[] = [
  {
    thread_id: "uc-thread-cordillera-agri",
    created_at: "2026-12-14T09:10:00.000Z",
    updated_at: "2026-12-14T09:12:44.000Z",
    metadata: { title: "Benguet Highland Vegetable Yield & Climate Resilience" },
    status: "idle",
    values: {
      title: "Benguet Highland Vegetable Yield & Climate Resilience",
      artifacts: [
        "/mnt/user-data/outputs/benguet-yield-report.md",
        "/mnt/user-data/outputs/uc-research-brief.pdf",
        "/mnt/user-data/outputs/yield-trend-plot.svg",
        "/mnt/user-data/workspace/analyze_benguet.py",
      ],
      todos: [
        { content: "Gather DA-CAR & PAGASA Benguet yield series (2020–2025)", status: "completed" },
        { content: "Run Python sandbox correlation & 2026 forecast", status: "completed" },
        { content: "Generate UC-branded Markdown report, PDF brief, and SVG plot", status: "completed" },
      ],
      messages: [
        {
          id: "msg-agri-1",
          type: "human",
          content:
            "Conduct a long-horizon research analysis on Benguet highland vegetable yields (cabbage & potato, 2020–2026) vs. monsoon rainfall anomalies. Generate a cited Markdown report, an executive PDF brief, and a UC-branded data plot.",
        },
        {
          id: "msg-agri-2",
          type: "ai",
          content:
            "I orchestrated **3 parallel UC-Flow sub-agents** running on **UC Local vLLM (`Qwen 2.5 72B` + `Llama 3.3 70B`)** inside an isolated Python sandbox to complete your Benguet highland agriculture study.\n\n### Key Research Findings\n- **Cabbage Yield Growth:** Increased **+44.6%** from `14.8 t/ha` (2020) to `21.4 t/ha` (2025), forecasted at **`22.8 t/ha`** in 2026.\n- **Highland Potato Resilience:** Improved **+31.2%** with ridge-furrow drainage during monsoon surges.\n- **Statistical Significance:** Farms with IoT micro-irrigation experienced **38% fewer monsoon yield shocks** ($r = 0.992$, $p < 0.01$).\n\n### Generated Deliverables\nOpen the **Deliverables Preview Panel** on the right (tabs for **Markdown**, **PDF**, **Data Plots**, and **Sandbox**) to inspect:\n1. `benguet-yield-report.md` — Full research manuscript with APA 7th citations\n2. `uc-research-brief.pdf` — Printable UC executive summary PDF\n3. `yield-trend-plot.svg` — UC Forest Green & Gold yield-vs-rainfall visualization\n4. `analyze_benguet.py` — Reproducible sandbox analysis script",
        },
      ],
    },
  } as unknown as AgentThread,
  {
    thread_id: "uc-thread-ched-proposal",
    created_at: "2026-12-13T10:02:00.000Z",
    updated_at: "2026-12-13T10:04:30.000Z",
    metadata: { title: "CHED Grant Proposal: AI Early Landslide Warning" },
    status: "idle",
    values: {
      title: "CHED Grant Proposal: AI Early Landslide Warning",
      artifacts: [
        "/mnt/user-data/outputs/ched-landslide-proposal.md",
        "/mnt/user-data/outputs/ched-proposal-brief.pdf",
      ],
      todos: [
        { content: "Apply uc-ched-proposal Markdown skill template", status: "completed" },
        { content: "Draft rationale, 12-node sensor architecture, and PHP 2.1M budget", status: "completed" },
      ],
      messages: [
        {
          id: "msg-ched-1",
          type: "human",
          content:
            "Draft a CHED IDIG research grant proposal for an AI-assisted early landslide warning system along Kennon Road and Halsema Highway using our `uc-ched-proposal` skill.",
        },
        {
          id: "msg-ched-2",
          type: "ai",
          content:
            "Your CHED IDIG proposal has been drafted using the **`uc-ched-proposal`** institutional skill on **DeepSeek-R1 Distill 32B (UC Local vLLM)**.\n\n- **Total Proposed Budget:** `PHP 2,100,000` across 18 months\n- **Deliverables Generated:** `ched-landslide-proposal.md` and `ched-proposal-brief.pdf`\n\nUse the **Deliverables Preview Panel** to switch between the formatted Markdown proposal and inline PDF brief.",
        },
      ],
    },
  } as unknown as AgentThread,
  {
    thread_id: "uc-thread-vllm-benchmark",
    created_at: "2026-12-12T14:20:00.000Z",
    updated_at: "2026-12-12T14:21:25.000Z",
    metadata: { title: "UC Local vLLM Node Benchmark (Qwen 2.5 vs DeepSeek-R1)" },
    status: "idle",
    values: {
      title: "UC Local vLLM Node Benchmark (Qwen 2.5 vs DeepSeek-R1)",
      artifacts: [
        "/mnt/user-data/outputs/uc-vllm-benchmark.md",
        "/mnt/user-data/outputs/vllm-throughput-plot.svg",
        "/mnt/user-data/outputs/uc-vllm-benchmark.pdf",
      ],
      todos: [
        { content: "Benchmark UC campus vLLM GPU node latency & throughput", status: "completed" },
        { content: "Render comparison plot & institutional deployment brief", status: "completed" },
      ],
      messages: [
        {
          id: "msg-vllm-1",
          type: "human",
          content:
            "Compare our on-premise UC vLLM node models (Qwen 2.5 72B, DeepSeek-R1 32B, Llama 3.3 70B) against cloud APIs for campus academic research workloads.",
        },
        {
          id: "msg-vllm-2",
          type: "ai",
          content:
            "Benchmark completed inside the UC sandbox. On-premise **vLLM** delivers **zero external data egress** for unpublished UC theses and **112–164ms TTFT** on campus LAN.\n\nInspect `uc-vllm-benchmark.md`, `vllm-throughput-plot.svg`, and `uc-vllm-benchmark.pdf` in the Deliverables Preview Panel.",
        },
      ],
    },
  } as unknown as AgentThread,
];
