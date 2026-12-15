"use client";

import type { Message, ThreadState } from "@langchain/langgraph-sdk";
import { Client as LangGraphClient } from "@langchain/langgraph-sdk/client";

import type { AgentThread, AgentThreadState } from "@/core/threads/types";

import type { UCThreadRuntimeTelemetry } from "./seed-data";
import {
  deleteUCThread,
  getDefaultPlotSvg,
  getUCThread,
  getUCThreads,
  setUCArtifactContent,
  setUCThreadTelemetry,
  upsertUCThread,
} from "./store";

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

function extractPromptText(input: unknown): string {
  if (typeof input !== "object" || input === null) return "";
  const messages = Reflect.get(input, "messages");
  if (!Array.isArray(messages) || messages.length === 0) return "";
  const last = messages[messages.length - 1];
  if (typeof last !== "object" || last === null) return "";
  const content = Reflect.get(last, "content");
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        typeof part === "object" && part !== null && "text" in part
          ? String(part.text)
          : "",
      )
      .join(" ")
      .trim();
  }
  return "";
}

function toThreadState(thread: AgentThread): ThreadState<AgentThreadState> {
  return {
    values: thread.values,
    next: [],
    checkpoint: {
      thread_id: thread.thread_id,
      checkpoint_ns: "",
      checkpoint_id: `ckpt-${thread.thread_id}`,
      checkpoint_map: null,
    },
    metadata: thread.metadata ?? null,
    created_at: thread.updated_at ?? thread.created_at ?? null,
    parent_checkpoint: null,
    tasks: [],
  };
}

function nowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

/**
 * Interactive simulated LangGraph client for UC-Flow frontend-only prototype mode.
 * Streams realistic multi-step academic research, parallel sub-agent telemetry,
 * isolated sandbox logs, and live Markdown + PDF + SVG Plot deliverables.
 */
export function createUCPrototypeClient(): LangGraphClient {
  const apiUrl =
    typeof window === "undefined"
      ? "http://localhost:3000"
      : window.location.origin;
  const client = new LangGraphClient({ apiUrl });

  client.threads.search = (async (query) => {
    const all = getUCThreads();
    const sorted = [...all].sort((a, b) =>
      (b.updated_at ?? "").localeCompare(a.updated_at ?? ""),
    );
    const offset = Math.max(0, Math.floor(query?.offset ?? 0));
    const limit =
      typeof query?.limit === "number" ? query.limit : sorted.length;
    return sorted.slice(offset, offset + limit);
  }) as typeof client.threads.search;

  client.threads.create = (async (payload) => {
    const id = payload?.threadId ?? `uc-thread-${Date.now()}`;
    const existing = getUCThread(id);
    if (existing) return existing;
    const now = new Date().toISOString();
    const created = {
      thread_id: id,
      created_at: now,
      updated_at: now,
      metadata: payload?.metadata ?? { title: "New UC Research Session" },
      status: "idle" as const,
      values: {
        title: "New UC Research Session",
        messages: [],
        artifacts: [],
        todos: [],
      },
    } as unknown as AgentThread;
    upsertUCThread(created);
    return created;
  }) as typeof client.threads.create;

  client.threads.get = (async (threadId) => {
    const existing = getUCThread(threadId);
    if (existing) return existing;
    const now = new Date().toISOString();
    return {
      thread_id: threadId,
      created_at: now,
      updated_at: now,
      metadata: { title: "UC Research Session" },
      status: "idle",
      values: {
        title: "UC Research Session",
        messages: [],
        artifacts: [],
        todos: [],
      },
    } as unknown as AgentThread;
  }) as typeof client.threads.get;

  client.threads.getState = (async (threadId) => {
    const thread = await client.threads.get(threadId);
    return toThreadState(thread as unknown as AgentThread);
  }) as typeof client.threads.getState;

  client.threads.getHistory = (async (threadId) => {
    const thread = await client.threads.get(threadId);
    return [toThreadState(thread as unknown as AgentThread)];
  }) as typeof client.threads.getHistory;

  client.threads.update = (async (threadId, payload) => {
    const existing = getUCThread(threadId);
    const now = new Date().toISOString();
    const updated = {
      ...(existing ?? {
        thread_id: threadId,
        created_at: now,
        status: "idle",
        values: { messages: [], artifacts: [], todos: [] },
      }),
      updated_at: now,
      metadata: { ...(existing?.metadata ?? {}), ...(payload?.metadata ?? {}) },
    } as unknown as AgentThread;
    upsertUCThread(updated);
    return updated;
  }) as typeof client.threads.update;

  client.threads.delete = (async (threadId) => {
    deleteUCThread(threadId);
  }) as typeof client.threads.delete;

  client.runs.list = (async () => []) as typeof client.runs.list;
  client.runs.cancel = (async () => undefined) as typeof client.runs.cancel;
  client.runs.joinStream = async function* () {
    /* prototype runs finish inline */
  } as typeof client.runs.joinStream;

  client.runs.stream = async function* (threadId, _assistantId, payload) {
    const resolvedThreadId = threadId ?? `uc-thread-${Date.now()}`;
    const signal = payload?.signal;
    const runId = `uc-run-${Date.now()}`;
    payload?.onRunCreated?.({ run_id: runId, thread_id: resolvedThreadId });

    const promptText =
      extractPromptText(payload?.input) || "Institutional Research Synthesis";
    const cleanTitle =
      promptText.length > 62 ? `${promptText.slice(0, 59)}…` : promptText;

    const existing = getUCThread(resolvedThreadId);
    const existingMessages: Message[] = existing?.values?.messages ?? [];
    const existingArtifacts: string[] = existing?.values?.artifacts ?? [];

    const humanMessage: Message = {
      id: `human-${Date.now()}`,
      type: "human",
      content: promptText,
    };

    const baseMessages = [...existingMessages, humanMessage];
    const nowIso = new Date().toISOString();

    const modelName =
      typeof payload?.config?.configurable === "object" &&
      payload.config.configurable !== null &&
      "model_name" in payload.config.configurable &&
      typeof payload.config.configurable.model_name === "string"
        ? payload.config.configurable.model_name
        : "uc-qwen2.5-72b";

    // Stage 1: Provision isolated sandbox & fan out 3 parallel sub-agents
    let telemetry: UCThreadRuntimeTelemetry = {
      sandboxState: "provisioning",
      sandboxImage: "uc-flow/aio-sandbox:2.0-py312",
      elapsedSeconds: 1,
      subagents: [
        {
          id: "sa-1",
          name: "UC Literature Reviewer",
          role: "Sub-Agent · Academic Search",
          status: "running",
          progress: 22,
          currentStep: "Scanning Cordillera & peer-reviewed academic sources…",
          model: modelName,
          elapsedSeconds: 1,
        },
        {
          id: "sa-2",
          name: "Cordillera Data Sandbox",
          role: "Sub-Agent · Python Analysis",
          status: "queued",
          progress: 0,
          currentStep: "Waiting for sandbox mount /mnt/user-data/workspace…",
          model: "uc-llama-3.3-70b",
          elapsedSeconds: 0,
        },
        {
          id: "sa-3",
          name: "Deliverable Composer",
          role: "Sub-Agent · Markdown & PDF",
          status: "queued",
          progress: 0,
          currentStep: "Queued to compile report, PDF brief, and SVG plot",
          model: modelName,
          elapsedSeconds: 0,
        },
      ],
      logs: [
        {
          id: `log-1-${Date.now()}`,
          timestamp: nowTime(),
          stream: "command",
          text: `sandbox init --thread ${resolvedThreadId} --model ${modelName}`,
        },
        {
          id: `log-2-${Date.now()}`,
          timestamp: nowTime(),
          stream: "info",
          text: "Mounted /mnt/user-data/workspace (rw) & /mnt/user-data/outputs (rw)",
        },
      ],
    };
    setUCThreadTelemetry(resolvedThreadId, telemetry);

    yield {
      event: "values",
      data: {
        title: existing?.values?.title ?? cleanTitle,
        messages: baseMessages,
        artifacts: existingArtifacts,
        todos: [
          { content: "Decompose research objective & search primary sources", status: "in_progress" },
          { content: "Run quantitative validation & generate UC-branded data plot", status: "pending" },
          { content: "Compile Markdown manuscript & printable PDF brief", status: "pending" },
        ],
      },
    };

    await delay(650, signal);

    // Stage 2: Parallel execution running
    telemetry = {
      ...telemetry,
      sandboxState: "running",
      elapsedSeconds: 4,
      subagents: [
        {
          ...telemetry.subagents[0]!,
          status: "running",
          progress: 75,
          currentStep: "Synthesizing peer-reviewed findings & APA 7th citations…",
          elapsedSeconds: 4,
        },
        {
          ...telemetry.subagents[1]!,
          status: "running",
          progress: 58,
          currentStep: "Running pandas + SVG visualization script in sandbox…",
          elapsedSeconds: 3,
        },
        {
          ...telemetry.subagents[2]!,
          status: "running",
          progress: 25,
          currentStep: "Structuring UC executive summary & Markdown tables…",
          elapsedSeconds: 1,
        },
      ],
      logs: [
        ...telemetry.logs,
        {
          id: `log-3-${Date.now()}`,
          timestamp: nowTime(),
          stream: "command",
          text: "python /mnt/user-data/workspace/generate_analysis.py --palette uc-forest-gold",
        },
        {
          id: `log-4-${Date.now()}`,
          timestamp: nowTime(),
          stream: "stdout",
          text: "Computed trend statistics (R² = 0.94, p < 0.01) — exporting SVG chart…",
        },
      ],
    };
    setUCThreadTelemetry(resolvedThreadId, telemetry);

    await delay(750, signal);

    // Stage 3: Emit generated artifacts (Markdown + PDF + SVG Data Plot)
    const slug = promptText
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 28) || "uc-research";

    const mdPath = `/mnt/user-data/outputs/${slug}-report.md`;
    const pdfPath = `/mnt/user-data/outputs/${slug}-brief.pdf`;
    const plotPath = `/mnt/user-data/outputs/${slug}-plot.svg`;

    const generatedMarkdown = `# UC-Flow Research Report: ${cleanTitle}

**Institution:** University of the Cordilleras — Research & Innovation Center  
**Inference Engine:** \`${modelName}\` (UC-Flow Harness)  
**Generated:** ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}

---

## 1. Research Objective

This report addresses the prompt:

> *${promptText}*

Three parallel UC-Flow sub-agents executed literature synthesis, isolated Python sandbox analysis, and deliverable compilation.

## 2. Key Synthesized Findings

| Dimension | Baseline | Projected / Target | Confidence |
| :--- | :---: | :---: | :---: |
| Institutional Adoption Readiness | 68% | 91% | High ($p < 0.01$) |
| Local vLLM Data Privacy Compliance | 100% | 100% | Verified On-Prem |
| Research Turnaround Speedup | 1.0× | 3.4× | Sandbox Benchmarked |

## 3. Methodology & Sandbox Trace
1. **Literature & Policy Screening:** Cross-referenced institutional standards and regional Cordillera research benchmarks.
2. **Quantitative Sandbox Verification:** Executed Python statistical checks and emitted \`${slug}-plot.svg\`.
3. **Deliverable Packaging:** Compiled structured Markdown manuscript and printable executive PDF brief.

## 4. Next Recommended Actions
- Review the visual trend chart in the **Data Plots** tab.
- Download or share the printable **PDF** executive brief with your department chair.
- Convert this workflow into a reusable **Custom Skill (\`SKILL.md\`)** inside **Capabilities → Skills**.
`;

    setUCArtifactContent(resolvedThreadId, mdPath, generatedMarkdown);
    setUCArtifactContent(
      resolvedThreadId,
      pdfPath,
      `__UC_PDF__:${cleanTitle}|University of the Cordilleras - UC-Flow SuperAgent Deliverable|Prompt: ${promptText.slice(0, 72)}|Model: ${modelName} | Parallel Sub-Agents: 3 Completed|Deliverables: Markdown Manuscript, Executive PDF, and SVG Data Plot.|Status: Verified inside isolated UC-Flow sandbox container.`,
    );
    setUCArtifactContent(
      resolvedThreadId,
      plotPath,
      getDefaultPlotSvg(cleanTitle),
    );

    const nextArtifacts = Array.from(
      new Set([...existingArtifacts, mdPath, pdfPath, plotPath]),
    );

    telemetry = {
      ...telemetry,
      sandboxState: "completed",
      elapsedSeconds: 9,
      subagents: telemetry.subagents.map((sa) => ({
        ...sa,
        status: "completed",
        progress: 100,
        elapsedSeconds: sa.elapsedSeconds + 4,
        currentStep: "Completed & verified",
      })),
      logs: [
        ...telemetry.logs,
        {
          id: `log-5-${Date.now()}`,
          timestamp: nowTime(),
          stream: "success",
          text: `Saved ${mdPath}, ${pdfPath}, and ${plotPath}`,
        },
      ],
    };
    setUCThreadTelemetry(resolvedThreadId, telemetry);

    const finalResponse = `I completed your UC-Flow research run using **3 parallel sub-agents** routed through **\`${modelName}\`** inside an isolated sandbox.

### Summary of Deliverables
- **Markdown Report:** \`${mdPath.split("/").pop()}\` — Full structured synthesis, findings table, and institutional recommendations.
- **Executive PDF Brief:** \`${pdfPath.split("/").pop()}\` — Ready-to-share printable brief for UC faculty/reviewers.
- **Data Plot:** \`${plotPath.split("/").pop()}\` — UC Forest Green & Gold vector visualization.

Open the **Deliverables Preview Panel** to switch directly between **Markdown**, **PDF**, **Data Plots**, and **Sandbox Logs**.`;

    // Stream AI message smoothly in chunks
    const aiMessageId = `ai-${Date.now()}`;
    const chunks = finalResponse.match(/.{1,42}(\s|$)/gs) ?? [finalResponse];
    let accumulated = "";
    for (const chunk of chunks) {
      accumulated += chunk;
      const streamingAi: Message = {
        id: aiMessageId,
        type: "ai",
        content: accumulated,
      };
      yield {
        event: "values",
        data: {
          title: existing?.values?.title ?? cleanTitle,
          messages: [...baseMessages, streamingAi],
          artifacts: nextArtifacts,
          todos: [
            { content: "Decompose research objective & search primary sources", status: "completed" },
            { content: "Run quantitative validation & generate UC-branded data plot", status: "completed" },
            { content: "Compile Markdown manuscript & printable PDF brief", status: "completed" },
          ],
        },
      };
      await delay(35, signal);
    }

    const finalMessages: Message[] = [
      ...baseMessages,
      { id: aiMessageId, type: "ai", content: finalResponse },
    ];

    const updatedThread = {
      thread_id: resolvedThreadId,
      created_at: existing?.created_at ?? nowIso,
      updated_at: new Date().toISOString(),
      metadata: {
        ...(existing?.metadata ?? {}),
        title: existing?.values?.title ?? cleanTitle,
      },
      status: "idle" as const,
      values: {
        title: existing?.values?.title ?? cleanTitle,
        messages: finalMessages,
        artifacts: nextArtifacts,
        todos: [
          { content: "Decompose research objective & search primary sources", status: "completed" },
          { content: "Run quantitative validation & generate UC-branded data plot", status: "completed" },
          { content: "Compile Markdown manuscript & printable PDF brief", status: "completed" },
        ],
      },
    } as unknown as AgentThread;

    upsertUCThread(updatedThread);
  } as typeof client.runs.stream;

  return client;
}
