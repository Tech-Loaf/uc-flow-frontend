import type { CreateAgentRequest, UpdateAgentRequest } from "@/core/agents/types";
import { getBackendBaseURL } from "@/core/config";
import type { FeaturesResponse } from "@/core/features/api";
import type { UserMemory } from "@/core/memory/types";
import type { ModelConnection, SaveModelRequest } from "@/core/models/management";

import {
  createUCAgent,
  deleteUCAgent,
  deleteUCThread,
  getUCAgent,
  getUCAgents,
  getUCArtifactContent,
  getUCManagedModels,
  getUCProviders,
  getUCRuntimeModels,
  getUCSkills,
  getUCThread,
  getUCThreads,
  resolveUCPdfBytes,
  saveUCManagedModel,
  setUCArtifactContent,
  toggleUCSkillEnabled,
  updateUCAgent,
  upsertUCThread,
} from "./store";

async function parseJsonBody<T>(init?: RequestInit): Promise<T | null> {
  if (!init?.body || typeof init.body !== "string") return null;
  try {
    return JSON.parse(init.body) as T;
  } catch {
    return null;
  }
}

/**
 * Interactive frontend-only REST API responder for UC-Flow prototype mode.
 * Handles GET/POST/PUT/PATCH/DELETE across models (vLLM + Cloud), agents,
 * skills, threads, artifacts, and workspace features without requiring a backend.
 */
export async function ucPrototypeApiResponse(
  input: string,
  init?: RequestInit,
): Promise<Response | null> {
  const origin =
    typeof window === "undefined"
      ? `http://${process.env.HOSTNAME ?? "127.0.0.1"}:${process.env.PORT ?? "3000"}`
      : window.location.origin;

  const url = new URL(input, origin);
  const roots = [
    new URL(`${getBackendBaseURL()}/api/`, origin),
    new URL("/api/", origin),
  ];
  const root = roots.find(
    (candidate) =>
      url.origin === candidate.origin &&
      url.pathname.startsWith(candidate.pathname),
  );
  if (!root) return null;

  init?.signal?.throwIfAborted();
  const method = (init?.method ?? "GET").toUpperCase();
  const path = url.pathname.slice(root.pathname.length).replace(/\/$/, "");

  /* -------------------- FEATURES -------------------- */
  if (path === "features") {
    const features: FeaturesResponse = {
      agents_api: { enabled: true },
      browser_control: { enabled: false },
      mcp_tasks: { enabled: false },
      subagent_batches: {
        enabled: true,
        repository_available: true,
        worker_running: true,
        max_running: 4,
      },
      conversation_references: { enabled: false, max_references: 0 },
    };
    return Response.json(features);
  }

  /* -------------------- MODELS & vLLM MANAGEMENT -------------------- */
  if (path === "models") {
    return Response.json({
      models: getUCRuntimeModels(),
      token_usage: { enabled: true },
    });
  }

  if (path === "managed-models/providers") {
    return Response.json({ providers: getUCProviders() });
  }

  if (path === "managed-models") {
    if (method === "GET") {
      return Response.json({ models: getUCManagedModels() });
    }
    if (method === "PUT") {
      const body = await parseJsonBody<SaveModelRequest>(init);
      if (!body?.config?.name) {
        return Response.json(
          { detail: "Model name is required" },
          { status: 422 },
        );
      }
      const saved = saveUCManagedModel(body.config);
      return Response.json(saved);
    }
  }

  if (path === "managed-models/test" && method === "POST") {
    await new Promise((resolve) => setTimeout(resolve, 420));
    return Response.json({ ok: true, message: "success" });
  }

  if (path === "managed-models/discover" && method === "POST") {
    const body = await parseJsonBody<ModelConnection>(init);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const configured = new Set(getUCManagedModels().map((m) => m.model));
    const catalogIds =
      body?.provider === "vllm" || body?.provider === "openai-compatible"
        ? [
            "Qwen/Qwen2.5-72B-Instruct",
            "Qwen/Qwen2.5-Coder-32B-Instruct",
            "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
            "meta-llama/Llama-3.3-70B-Instruct",
            "mistralai/Mistral-Small-24B-Instruct-2501",
          ]
        : ["gpt-4.1", "gpt-4.1-mini", "claude-3-7-sonnet-latest", "gemini-2.5-pro"];
    return Response.json({
      models: catalogIds.map((id) => ({ id, configured: configured.has(id) })),
      truncated: false,
    });
  }

  if (path === "managed-models/import" && method === "POST") {
    const body = await parseJsonBody<{
      connection: ModelConnection;
      model: string;
    }>(init);
    if (!body?.model) {
      return Response.json({ status: "failed", message: "connection_failed" });
    }
    const slug = body.model
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const saved = saveUCManagedModel({
      name: slug,
      display_name: `${body.model.split("/").pop() ?? body.model} (${body.connection.provider === "vllm" ? "UC vLLM" : body.connection.provider})`,
      provider: body.connection.provider,
      model: body.model,
      base_url: body.connection.base_url ?? null,
      enabled: true,
      supports_vision: false,
      context_window: 131072,
      max_tokens: 8192,
    });
    return Response.json({ status: "saved", model: saved });
  }

  /* -------------------- AGENTS -------------------- */
  if (path === "agent-tool-groups") {
    return Response.json({
      tool_groups: ["web", "file:read", "file:write", "bash"],
    });
  }

  if (path === "agents/check") {
    const name = url.searchParams.get("name")?.trim() ?? "";
    const exists = getUCAgents().some(
      (a) => a.name.toLowerCase() === name.toLowerCase(),
    );
    return Response.json({ available: !exists, name });
  }

  if (path === "agents") {
    if (method === "GET") {
      return Response.json({ agents: getUCAgents() });
    }
    if (method === "POST") {
      const body = await parseJsonBody<CreateAgentRequest>(init);
      if (!body?.name) {
        return Response.json({ detail: "Agent name required" }, { status: 422 });
      }
      return Response.json(createUCAgent(body));
    }
  }

  if (path.startsWith("agents/")) {
    const rest = path.slice("agents/".length);
    if (rest.endsWith("/export")) {
      const name = decodeURIComponent(rest.slice(0, -"/export".length));
      const agent = getUCAgent(name);
      if (!agent) return Response.json({ detail: "Not found" }, { status: 404 });
      return Response.json({
        format: "deerflow.custom-agent",
        version: 1,
        agent,
      });
    }
    const name = decodeURIComponent(rest);
    if (method === "GET") {
      const agent = getUCAgent(name);
      if (!agent) return Response.json({ detail: "Not found" }, { status: 404 });
      return Response.json(agent);
    }
    if (method === "PUT") {
      const body = await parseJsonBody<UpdateAgentRequest>(init);
      const updated = updateUCAgent(name, body ?? {});
      if (!updated)
        return Response.json({ detail: "Not found" }, { status: 404 });
      return Response.json(updated);
    }
    if (method === "DELETE") {
      deleteUCAgent(name);
      return new Response(null, { status: 204 });
    }
  }

  /* -------------------- SKILLS -------------------- */
  if (path === "skills") {
    return Response.json({ skills: getUCSkills() });
  }

  if (path === "skills/diagnostics/custom") {
    return Response.json({ diagnostics: [] });
  }

  if (path === "skills/reload" && method === "POST") {
    return Response.json({ ok: true });
  }

  if (path.startsWith("skills/") && method === "PUT") {
    const name = decodeURIComponent(path.slice("skills/".length));
    const body = await parseJsonBody<{ enabled: boolean }>(init);
    const updated = toggleUCSkillEnabled(name, Boolean(body?.enabled));
    if (!updated) return Response.json({ detail: "Not found" }, { status: 404 });
    return Response.json(updated);
  }

  /* -------------------- THREADS & ARTIFACTS -------------------- */
  const artifactMatch = /^threads\/([^/]+)\/artifacts\/(.+)$/.exec(path);
  if (artifactMatch) {
    const threadId = decodeURIComponent(artifactMatch[1]!);
    const filepath = `/${artifactMatch[2]!
      .split("/")
      .map((s) => decodeURIComponent(s))
      .join("/")}`;

    if (method === "PUT") {
      const body = await parseJsonBody<{ content?: string }>(init);
      if (typeof body?.content === "string") {
        setUCArtifactContent(threadId, filepath, body.content);
      }
      return Response.json({
        path: filepath,
        sha256: "0".repeat(64),
        size: body?.content?.length ?? 0,
      });
    }

    if (filepath.toLowerCase().endsWith(".pdf")) {
      const pdfBytes = resolveUCPdfBytes(threadId, filepath);
      if (pdfBytes) {
        return new Response(pdfBytes.buffer as ArrayBuffer, {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${filepath.split("/").pop() ?? "deliverable.pdf"}"`,
          },
        });
      }
    }

    const content = getUCArtifactContent(threadId, filepath);
    if (content === undefined) {
      return Response.json({ detail: "Artifact not found" }, { status: 404 });
    }

    const contentType = filepath.endsWith(".svg")
      ? "image/svg+xml; charset=utf-8"
      : filepath.endsWith(".md")
        ? "text/markdown; charset=utf-8"
        : "text/plain; charset=utf-8";

    return new Response(content, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Artifact-Total-Bytes": String(content.length),
      },
    });
  }

  if (path === "threads" && method === "POST") {
    const body = await parseJsonBody<{ thread_id?: string; title?: string }>(init);
    const id = body?.thread_id ?? `uc-thread-${Date.now()}`;
    const now = new Date().toISOString();
    const existing = getUCThread(id);
    if (existing) return Response.json(existing);
    const created = {
      thread_id: id,
      created_at: now,
      updated_at: now,
      metadata: { title: body?.title ?? "New UC Research Thread" },
      status: "idle" as const,
      values: {
        title: body?.title ?? "New UC Research Thread",
        messages: [],
        artifacts: [],
        todos: [],
      },
    };
    upsertUCThread(created as never);
    return Response.json(created);
  }

  const threadDeleteMatch = /^threads\/([^/]+)$/.exec(path);
  if (threadDeleteMatch && method === "DELETE") {
    deleteUCThread(decodeURIComponent(threadDeleteMatch[1]!));
    return new Response(null, { status: 204 });
  }

  if (/^threads\/[^/]+\/messages\/page$/.test(path)) {
    return Response.json({ data: [], has_more: false, next_before_seq: null });
  }

  if (/^threads\/[^/]+\/token-usage$/.test(path)) {
    return Response.json({
      input_tokens: 12480,
      output_tokens: 3920,
      total_tokens: 16400,
      context_window: 131072,
    });
  }

  if (path === "threads/search") {
    return Response.json(getUCThreads());
  }

  /* -------------------- SUBAGENTS, MEMORY, CHANNELS, MISC -------------------- */
  if (path === "subagents") {
    return Response.json({
      subagents: getUCAgents().map((a) => ({
        name: a.name,
        description: a.description,
        model: a.model,
      })),
    });
  }

  if (path === "memory" || path === "memory/export") {
    const now = "2026-12-14T08:00:00.000Z";
    const memory: UserMemory = {
      version: "1.0",
      lastUpdated: now,
      user: {
        workContext: {
          summary:
            "University of the Cordilleras faculty & research team focusing on Cordillera sustainable agriculture, disaster resilience, and CHED/DOST grant proposals.",
          updatedAt: now,
        },
        personalContext: {
          summary: "Prefers APA 7th citations and local UC vLLM models for sensitive institutional datasets.",
          updatedAt: now,
        },
        topOfMind: {
          summary: "Benguet highland agriculture study and CHED IDIG landslide warning proposal.",
          updatedAt: now,
        },
        cognitiveStyle: {
          summary: "Structured academic rigor with reproducible Python sandbox plots and concise executive briefs.",
          updatedAt: now,
        },
      },
      history: {
        recentMonths: { summary: "Active UC-Flow research pilot across CITCS, CEA, and Graduate School.", updatedAt: now },
        earlierContext: { summary: "", updatedAt: now },
        longTermBackground: { summary: "University of the Cordilleras (UC-BCF), Baguio City.", updatedAt: now },
      },
      facts: [],
    };
    return Response.json(memory);
  }

  if (
    path === "projects" ||
    path === "scheduled-tasks" ||
    /^scheduled-tasks\/[^/]+\/runs$/.test(path) ||
    /^threads\/[^/]+\/scheduled-tasks$/.test(path) ||
    /^threads\/[^/]+\/subagent-batches$/.test(path) ||
    /^threads\/[^/]+\/subagent-batches\/[^/]+\/items$/.test(path) ||
    /^threads\/[^/]+\/background-tasks$/.test(path) ||
    /^threads\/[^/]+\/runs\/[^/]+\/events$/.test(path)
  ) {
    return Response.json(path === "projects" ? { projects: [] } : []);
  }

  if (path === "channels/providers") {
    return Response.json({ enabled: false, providers: [] });
  }
  if (path === "channels/connections") {
    return Response.json({ connections: [] });
  }
  if (path === "suggestions/config") {
    return Response.json({ enabled: true, max_suggestions: 3 });
  }
  if (path === "mcp/config") {
    return Response.json({ mcp_servers: {} });
  }
  if (path === "capabilities/catalog") {
    return Response.json({ plugins: [], extensions: [] });
  }

  // Graceful empty JSON fallback for auxiliary workspace polling endpoints in prototype mode.
  return Response.json({});
}
