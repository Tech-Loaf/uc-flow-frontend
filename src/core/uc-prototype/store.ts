"use client";

import { useEffect, useState } from "react";

import type { Agent, CreateAgentRequest, UpdateAgentRequest } from "@/core/agents/types";
import type { ManagedModel, ModelDraft } from "@/core/models/management";
import type { AgentThread } from "@/core/threads/types";

import {
  BENGUET_YIELD_SVG,
  buildMinimalPdfBytes,
  INITIAL_AGENT_META,
  INITIAL_AGENTS,
  INITIAL_ARTIFACTS,
  INITIAL_MANAGED_MODELS,
  INITIAL_PROVIDERS,
  INITIAL_SKILLS,
  INITIAL_TELEMETRY,
  INITIAL_THREADS,
  managedModelToRuntimeModel,
  type UCAgentMeta,
  type UCSkillDocument,
  type UCThreadRuntimeTelemetry,
} from "./seed-data";

const STORAGE_KEY = "ucflow.prototype.state.v1";

interface UCPrototypeState {
  models: ManagedModel[];
  agents: Agent[];
  agentMeta: Record<string, UCAgentMeta>;
  skills: UCSkillDocument[];
  threads: AgentThread[];
  artifacts: Record<string, Record<string, string>>;
  telemetry: Record<string, UCThreadRuntimeTelemetry>;
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function createInitialState(): UCPrototypeState {
  return {
    models: structuredClone(INITIAL_MANAGED_MODELS),
    agents: structuredClone(INITIAL_AGENTS),
    agentMeta: structuredClone(INITIAL_AGENT_META),
    skills: structuredClone(INITIAL_SKILLS),
    threads: structuredClone(INITIAL_THREADS),
    artifacts: structuredClone(INITIAL_ARTIFACTS),
    telemetry: structuredClone(INITIAL_TELEMETRY),
  };
}

let memoryState: UCPrototypeState | null = null;

function loadState(): UCPrototypeState {
  if (typeof window === "undefined") {
    return memoryState ?? (memoryState = createInitialState());
  }
  if (memoryState) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UCPrototypeState>;
      memoryState = {
        models:
          Array.isArray(parsed.models) && parsed.models.length > 0
            ? parsed.models
            : structuredClone(INITIAL_MANAGED_MODELS),
        agents:
          Array.isArray(parsed.agents) && parsed.agents.length > 0
            ? parsed.agents
            : structuredClone(INITIAL_AGENTS),
        agentMeta:
          parsed.agentMeta && typeof parsed.agentMeta === "object"
            ? { ...INITIAL_AGENT_META, ...parsed.agentMeta }
            : structuredClone(INITIAL_AGENT_META),
        skills:
          Array.isArray(parsed.skills) && parsed.skills.length > 0
            ? parsed.skills
            : structuredClone(INITIAL_SKILLS),
        threads:
          Array.isArray(parsed.threads) && parsed.threads.length > 0
            ? parsed.threads
            : structuredClone(INITIAL_THREADS),
        artifacts:
          parsed.artifacts && typeof parsed.artifacts === "object"
            ? { ...INITIAL_ARTIFACTS, ...parsed.artifacts }
            : structuredClone(INITIAL_ARTIFACTS),
        telemetry:
          parsed.telemetry && typeof parsed.telemetry === "object"
            ? { ...INITIAL_TELEMETRY, ...parsed.telemetry }
            : structuredClone(INITIAL_TELEMETRY),
      };
      return memoryState;
    }
  } catch {
    // Fall back to defaults if storage is unavailable or corrupted.
  }
  memoryState = createInitialState();
  return memoryState;
}

function persistState(state: UCPrototypeState) {
  memoryState = state;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing.
    }
  }
  emitChange();
}

export function subscribeUCPrototype(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetUCPrototypeState() {
  const fresh = createInitialState();
  persistState(fresh);
}

/* ==================== MODELS (vLLM + CLOUD) ==================== */

export function getUCProviders() {
  return INITIAL_PROVIDERS;
}

export function getUCManagedModels(): ManagedModel[] {
  return loadState().models;
}

export function getUCRuntimeModels() {
  return loadState()
    .models.filter((m) => m.enabled)
    .map(managedModelToRuntimeModel);
}

export function saveUCManagedModel(draft: ModelDraft): ManagedModel {
  const state = loadState();
  const idx = state.models.findIndex((m) => m.name === draft.name);
  const saved: ManagedModel = {
    name: draft.name,
    display_name: draft.display_name || draft.name,
    provider: draft.provider,
    model: draft.model,
    base_url: draft.base_url ?? null,
    enabled: draft.enabled,
    supports_vision: draft.supports_vision,
    reasoning: draft.reasoning ?? null,
    context_window: draft.context_window,
    max_tokens: draft.max_tokens,
    revision: `rev-${Date.now()}`,
    source: "managed",
    has_api_key: Boolean(draft.api_key) || (idx >= 0 ? state.models[idx]!.has_api_key : false),
  };
  const nextModels = [...state.models];
  if (idx >= 0) {
    nextModels[idx] = saved;
  } else {
    nextModels.unshift(saved);
  }
  persistState({ ...state, models: nextModels });
  return saved;
}

export function deleteUCManagedModel(name: string) {
  const state = loadState();
  persistState({
    ...state,
    models: state.models.filter((m) => m.name !== name),
  });
}

/* ==================== AGENTS ==================== */

export function getUCAgents(): Agent[] {
  return loadState().agents;
}

export function getUCAgent(name: string): Agent | undefined {
  return loadState().agents.find((a) => a.name === name);
}

export function getUCAgentMeta(name: string): UCAgentMeta {
  const meta = loadState().agentMeta[name];
  return (
    meta ?? {
      department: "University of the Cordilleras",
      status: "published",
      icon: "bot",
      updatedAt: new Date().toISOString(),
    }
  );
}

export function getAllUCAgentMeta(): Record<string, UCAgentMeta> {
  return loadState().agentMeta;
}

export function createUCAgent(
  req: CreateAgentRequest,
  meta?: Partial<UCAgentMeta>,
): Agent {
  const state = loadState();
  const agent: Agent = {
    name: req.name,
    display_name: req.display_name ?? req.name,
    description: req.description ?? "",
    model: req.model ?? "uc-qwen2.5-72b",
    tool_groups: req.tool_groups ?? ["web", "file:read", "file:write", "bash"],
    skills: req.skills ?? [],
    mcp_plugins: req.mcp_plugins ?? [],
    thinking_enabled: req.thinking_enabled ?? true,
    reasoning_effort: req.reasoning_effort ?? "medium",
    soul: req.soul ?? "",
  };
  const nextAgents = [
    agent,
    ...state.agents.filter((existing) => existing.name !== agent.name),
  ];
  const nextMeta: Record<string, UCAgentMeta> = {
    ...state.agentMeta,
    [agent.name]: {
      department: meta?.department ?? "University of the Cordilleras",
      status: meta?.status ?? "published",
      icon: meta?.icon ?? "bot",
      updatedAt: new Date().toISOString(),
    },
  };
  persistState({ ...state, agents: nextAgents, agentMeta: nextMeta });
  return agent;
}

export function updateUCAgent(
  name: string,
  req: UpdateAgentRequest,
  meta?: Partial<UCAgentMeta>,
): Agent | undefined {
  const state = loadState();
  const idx = state.agents.findIndex((a) => a.name === name);
  if (idx < 0) return undefined;
  const existing = state.agents[idx]!;
  const updated: Agent = {
    ...existing,
    display_name:
      req.display_name !== undefined ? req.display_name : existing.display_name,
    description: req.description ?? existing.description,
    model: req.model !== undefined ? req.model : existing.model,
    tool_groups:
      req.tool_groups !== undefined ? req.tool_groups : existing.tool_groups,
    skills: req.skills !== undefined ? req.skills : existing.skills,
    thinking_enabled:
      req.thinking_enabled !== undefined
        ? req.thinking_enabled
        : existing.thinking_enabled,
    reasoning_effort:
      req.reasoning_effort !== undefined
        ? req.reasoning_effort
        : existing.reasoning_effort,
    soul: req.soul !== undefined ? req.soul : existing.soul,
  };
  const nextAgents = [...state.agents];
  nextAgents[idx] = updated;
  const currentMeta = getUCAgentMeta(name);
  const nextMeta = {
    ...state.agentMeta,
    [name]: {
      ...currentMeta,
      ...meta,
      updatedAt: new Date().toISOString(),
    },
  };
  persistState({ ...state, agents: nextAgents, agentMeta: nextMeta });
  return updated;
}

export function deleteUCAgent(name: string) {
  const state = loadState();
  const nextMeta = { ...state.agentMeta };
  delete nextMeta[name];
  persistState({
    ...state,
    agents: state.agents.filter((a) => a.name !== name),
    agentMeta: nextMeta,
  });
}

/* ==================== SKILLS (SKILL.md) ==================== */

export function getUCSkills(): UCSkillDocument[] {
  return loadState().skills;
}

export function toggleUCSkillEnabled(
  name: string,
  enabled: boolean,
): UCSkillDocument | undefined {
  const state = loadState();
  const idx = state.skills.findIndex((s) => s.name === name);
  if (idx < 0) return undefined;
  const updated = {
    ...state.skills[idx]!,
    enabled,
    updatedAt: new Date().toISOString(),
  };
  const nextSkills = [...state.skills];
  nextSkills[idx] = updated;
  persistState({ ...state, skills: nextSkills });
  return updated;
}

export function saveUCSkillDocument(doc: UCSkillDocument): UCSkillDocument {
  const state = loadState();
  const normalized: UCSkillDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
  const idx = state.skills.findIndex((s) => s.name === normalized.name);
  const nextSkills = [...state.skills];
  if (idx >= 0) {
    nextSkills[idx] = normalized;
  } else {
    nextSkills.unshift(normalized);
  }
  persistState({ ...state, skills: nextSkills });
  return normalized;
}

export function deleteUCSkillDocument(name: string) {
  const state = loadState();
  persistState({
    ...state,
    skills: state.skills.filter((s) => s.name !== name),
  });
}

/* ==================== THREADS, ARTIFACTS & TELEMETRY ==================== */

export function getUCThreads(): AgentThread[] {
  return loadState().threads;
}

export function getUCThread(threadId: string): AgentThread | undefined {
  return loadState().threads.find((t) => t.thread_id === threadId);
}

export function upsertUCThread(thread: AgentThread) {
  const state = loadState();
  const idx = state.threads.findIndex((t) => t.thread_id === thread.thread_id);
  const nextThreads = [...state.threads];
  if (idx >= 0) {
    nextThreads[idx] = thread;
  } else {
    nextThreads.unshift(thread);
  }
  persistState({ ...state, threads: nextThreads });
}

export function deleteUCThread(threadId: string) {
  const state = loadState();
  const nextArtifacts = { ...state.artifacts };
  delete nextArtifacts[threadId];
  const nextTelemetry = { ...state.telemetry };
  delete nextTelemetry[threadId];
  persistState({
    ...state,
    threads: state.threads.filter((t) => t.thread_id !== threadId),
    artifacts: nextArtifacts,
    telemetry: nextTelemetry,
  });
}

export function getUCArtifactContent(
  threadId: string,
  filepath: string,
): string | undefined {
  const state = loadState();
  const normalized = filepath.startsWith("/") ? filepath : `/${filepath}`;
  return state.artifacts[threadId]?.[normalized];
}

export function getUCThreadArtifactsMap(
  threadId: string,
): Record<string, string> {
  return loadState().artifacts[threadId] ?? {};
}

export function setUCArtifactContent(
  threadId: string,
  filepath: string,
  content: string,
) {
  const state = loadState();
  const normalized = filepath.startsWith("/") ? filepath : `/${filepath}`;
  const threadFiles = {
    ...(state.artifacts[threadId] ?? {}),
    [normalized]: content,
  };
  persistState({
    ...state,
    artifacts: { ...state.artifacts, [threadId]: threadFiles },
  });
}

export function resolveUCPdfBytes(
  threadId: string,
  filepath: string,
): Uint8Array | null {
  const raw = getUCArtifactContent(threadId, filepath);
  if (!raw?.startsWith("__UC_PDF__:")) return null;
  const parts = raw.slice("__UC_PDF__:".length).split("|");
  const title = parts[0] ?? "UC-Flow Research Deliverable";
  const lines = parts.slice(1);
  return buildMinimalPdfBytes(title, lines);
}

export function getUCThreadTelemetry(
  threadId: string,
): UCThreadRuntimeTelemetry | undefined {
  return loadState().telemetry[threadId];
}

export function setUCThreadTelemetry(
  threadId: string,
  telemetry: UCThreadRuntimeTelemetry,
) {
  const state = loadState();
  persistState({
    ...state,
    telemetry: {
      ...state.telemetry,
      [threadId]: telemetry,
    },
  });
}

export function getDefaultPlotSvg(title: string): string {
  return BENGUET_YIELD_SVG.replace(
    "Benguet Highland Vegetable Yield vs. Rainfall Index (2020–2026)",
    title.slice(0, 56),
  );
}

/* ==================== REACT HOOKS ==================== */

export function useUCThreadTelemetry(threadId: string | undefined) {
  const [telemetry, setTelemetry] = useState<
    UCThreadRuntimeTelemetry | undefined
  >(() => (threadId ? getUCThreadTelemetry(threadId) : undefined));

  useEffect(() => {
    if (!threadId) {
      setTelemetry(undefined);
      return;
    }
    setTelemetry(getUCThreadTelemetry(threadId));
    return subscribeUCPrototype(() => {
      setTelemetry(getUCThreadTelemetry(threadId));
    });
  }, [threadId]);

  return telemetry;
}

export function useUCPrototypeSnapshot() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    return subscribeUCPrototype(() => setTick((t) => t + 1));
  }, []);
  return {
    tick,
    models: getUCManagedModels(),
    agents: getUCAgents(),
    agentMeta: getAllUCAgentMeta(),
    skills: getUCSkills(),
    threads: getUCThreads(),
  };
}
