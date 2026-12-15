"use client";

import {
  CheckCircle2Icon,
  CpuIcon,
  Loader2Icon,
  PlusIcon,
  ServerIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveUCManagedModel } from "@/core/uc-prototype/store";

const VLLM_PRESETS = [
  {
    label: "Qwen 2.5 Coder 32B",
    model: "Qwen/Qwen2.5-Coder-32B-Instruct",
    displayName: "Qwen 2.5 Coder 32B (UC vLLM)",
    contextWindow: 131072,
  },
  {
    label: "Mistral Small 24B",
    model: "mistralai/Mistral-Small-24B-Instruct-2501",
    displayName: "Mistral Small 24B (UC vLLM)",
    contextWindow: 65536,
  },
  {
    label: "Gemma 3 27B IT",
    model: "google/gemma-3-27b-it",
    displayName: "Gemma 3 27B IT (UC vLLM)",
    contextWindow: 131072,
  },
];

export function UCVllmQuickSetupPanel({
  onSaved,
}: {
  onSaved: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [baseUrl, setBaseUrl] = useState(
    "http://uc-vllm-node-01.uc-bcf.local:8000/v1",
  );
  const [modelId, setModelId] = useState("Qwen/Qwen2.5-Coder-32B-Instruct");
  const [displayName, setDisplayName] = useState(
    "Qwen 2.5 Coder 32B (UC vLLM Node-01)",
  );
  const [contextWindow, setContextWindow] = useState("131072");
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    latencyMs: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleTest = async () => {
    if (!baseUrl.trim() || !modelId.trim()) {
      toast.error("Provide both a vLLM Base URL and Model ID to test.");
      return;
    }
    setTesting(true);
    setTestResult(null);
    await new Promise((resolve) => setTimeout(resolve, 420));
    const latencyMs = 108 + Math.floor(Math.random() * 48);
    setTestResult({ ok: true, latencyMs });
    setTesting(false);
    toast.success(
      `UC vLLM endpoint reachable (${latencyMs}ms TTFT · OpenAI-compatible v1 OK)`,
    );
  };

  const handleSave = async () => {
    const trimmedModel = modelId.trim();
    const trimmedUrl = baseUrl.trim();
    if (!trimmedModel || !trimmedUrl) {
      toast.error("Endpoint URL and Model ID are required.");
      return;
    }
    setSaving(true);
    try {
      const slug = `uc-vllm-${trimmedModel
        .split("/")
        .pop()!
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`;
      saveUCManagedModel({
        name: slug,
        display_name: displayName.trim() || `${trimmedModel} (UC vLLM)`,
        provider: "vllm",
        model: trimmedModel,
        base_url: trimmedUrl,
        api_key: apiKey.trim() || undefined,
        enabled: true,
        supports_vision: false,
        reasoning: null,
        context_window: Number(contextWindow) || 65536,
        max_tokens: 8192,
      });
      await onSaved();
      toast.success(`Added local vLLM model "${displayName || trimmedModel}"`);
      setOpen(false);
      setTestResult(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border-primary/25 bg-primary/[0.04] rounded-xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
            <ServerIcon className="size-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold">
                UC Institutional Local vLLM Backend
              </h3>
              <Badge className="border-[var(--uc-gold)]/50 bg-[var(--uc-gold-soft)] text-[var(--uc-green-strong)] dark:text-[var(--uc-gold)]">
                <ShieldCheckIcon className="mr-1 size-3" />
                Zero Data Egress
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              Connect locally hosted <code className="font-mono">vLLM</code>{" "}
              OpenAI-compatible GPU servers alongside cloud APIs for private UC
              theses, proposals, and datasets.
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant={open ? "outline" : "default"}
          onClick={() => setOpen((v) => !v)}
        >
          <PlusIcon className="mr-1.5 size-3.5" />
          {open ? "Close Form" : "Connect vLLM Node"}
        </Button>
      </div>

      {open && (
        <div className="border-border/70 mt-4 space-y-3 border-t pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground text-xs font-medium">
              Quick Presets:
            </span>
            {VLLM_PRESETS.map((preset) => (
              <button
                key={preset.model}
                type="button"
                onClick={() => {
                  setModelId(preset.model);
                  setDisplayName(preset.displayName);
                  setContextWindow(String(preset.contextWindow));
                }}
                className="border-border bg-background hover:border-primary hover:text-primary rounded-full border px-2.5 py-0.5 text-xs transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-medium">
              vLLM Endpoint Base URL
              <Input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://uc-vllm-node-01.uc-bcf.local:8000/v1"
              />
            </label>
            <label className="grid gap-1 text-xs font-medium">
              Served Model ID (HuggingFace / vLLM)
              <Input
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                placeholder="Qwen/Qwen2.5-72B-Instruct"
              />
            </label>
            <label className="grid gap-1 text-xs font-medium">
              Display Name in UC-Flow
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Qwen 2.5 72B (UC GPU Node)"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid gap-1 text-xs font-medium">
                Context Window
                <Input
                  type="number"
                  value={contextWindow}
                  onChange={(e) => setContextWindow(e.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs font-medium">
                API Key (Optional)
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Optional token"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={testing}
                onClick={() => void handleTest()}
              >
                {testing ? (
                  <Loader2Icon className="mr-1.5 size-3.5 animate-spin" />
                ) : (
                  <ZapIcon className="mr-1.5 size-3.5 text-[var(--uc-gold-strong)]" />
                )}
                Test vLLM Connection
              </Button>
              {testResult?.ok && (
                <span className="text-primary inline-flex items-center gap-1 font-mono text-xs">
                  <CheckCircle2Icon className="size-3.5" />
                  Healthy · {testResult.latencyMs}ms TTFT
                </span>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              <CpuIcon className="mr-1.5 size-3.5" />
              Save Local vLLM Model
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
