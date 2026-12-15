"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  BotIcon,
  CheckIcon,
  GlobeIcon,
  SaveIcon,
  SendIcon,
  SparklesIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Agent } from "@/core/agents/types";
import {
  createUCAgent,
  getUCAgentMeta,
  getUCManagedModels,
  getUCSkills,
  updateUCAgent,
} from "@/core/uc-prototype/store";
import { cn } from "@/lib/utils";

const UC_DEPARTMENTS = [
  "UC Graduate School",
  "Research & Innovation Center",
  "CITCS Analytics Lab",
  "College of Engineering & Architecture",
  "College of Business Administration",
  "College of Nursing & Health Sciences",
  "UC Academic Writing Office",
];

const AGENT_TEMPLATES = [
  {
    label: "Literature Reviewer",
    displayName: "Systematic Literature Reviewer",
    slug: "uc-lit-reviewer-custom",
    department: "UC Graduate School",
    description:
      "Screens academic journals using PRISMA 2020 and outputs APA 7th synthesis tables.",
    model: "uc-qwen2.5-72b",
    skills: ["deep-research", "academic-paper-review", "uc-apa7-citation"],
    tools: ["web", "file:read", "file:write"],
    soul: "You are a UC Graduate School research assistant specializing in systematic literature reviews. Always cite peer-reviewed journals in APA 7th edition and identify research gaps clearly.",
  },
  {
    label: "Grant Proposal Drafter",
    displayName: "CHED / DOST Proposal Assistant",
    slug: "uc-grant-drafter-custom",
    department: "Research & Innovation Center",
    description:
      "Drafts CHED IDIG and DOST grant proposals complete with methodology, Gantt charts, and budgets.",
    model: "uc-deepseek-r1-32b",
    skills: ["uc-ched-proposal", "deep-research"],
    tools: ["web", "file:read", "file:write", "bash"],
    soul: "You are a University of the Cordilleras grant proposal specialist. Align every project with CHED NHERA and Cordillera Regional Development Priorities.",
  },
  {
    label: "Sandbox Data Analyst",
    displayName: "Quantitative Survey Analyst",
    slug: "uc-survey-analyst-custom",
    department: "CITCS Analytics Lab",
    description:
      "Runs Python statistical tests inside isolated sandboxes and exports UC-branded SVG plots.",
    model: "uc-llama-3.3-70b",
    skills: ["data-analysis", "chart-visualization", "cordillera-geospatial-plot"],
    tools: ["file:read", "file:write", "bash"],
    soul: "You are a quantitative analyst for UC-Flow. Execute reproducible Python scripts in the sandbox, verify p-values and confidence intervals, and generate clean charts.",
  },
];

const TOOL_OPTIONS = [
  { id: "web", label: "Web & Academic Search" },
  { id: "bash", label: "Isolated Python / Bash Sandbox" },
  { id: "file:read", label: "Read Uploaded Datasets" },
  { id: "file:write", label: "Generate Markdown / PDF / Plots" },
];

export function UCAgentBuilderForm({
  editingAgent,
  onSaved,
  onCancel,
}: {
  editingAgent?: Agent | null;
  onSaved: (agent: Agent, status: "published" | "draft") => void;
  onCancel?: () => void;
}) {
  const queryClient = useQueryClient();
  const models = getUCManagedModels().filter((m) => m.enabled);
  const allSkills = getUCSkills();
  const existingMeta = editingAgent ? getUCAgentMeta(editingAgent.name) : null;

  const [displayName, setDisplayName] = useState(
    editingAgent?.display_name ?? editingAgent?.name ?? "",
  );
  const [slug, setSlug] = useState(editingAgent?.name ?? "");
  const [department, setDepartment] = useState(
    existingMeta?.department ?? UC_DEPARTMENTS[0]!,
  );
  const [description, setDescription] = useState(
    editingAgent?.description ?? "",
  );
  const [model, setModel] = useState(
    editingAgent?.model ?? models[0]?.name ?? "uc-qwen2.5-72b",
  );
  const [selectedTools, setSelectedTools] = useState<string[]>(
    editingAgent?.tool_groups ?? ["web", "file:read", "file:write", "bash"],
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    editingAgent?.skills ?? ["deep-research"],
  );
  const [soul, setSoul] = useState(editingAgent?.soul ?? "");

  useEffect(() => {
    if (!editingAgent && displayName.trim()) {
      const generated = displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40);
      setSlug(generated);
    }
  }, [displayName, editingAgent]);

  const applyTemplate = (tpl: (typeof AGENT_TEMPLATES)[number]) => {
    setDisplayName(tpl.displayName);
    if (!editingAgent) setSlug(tpl.slug);
    setDepartment(tpl.department);
    setDescription(tpl.description);
    setModel(tpl.model);
    setSelectedSkills(tpl.skills);
    setSelectedTools(tpl.tools);
    setSoul(tpl.soul);
  };

  const toggleItem = (
    list: string[],
    setList: (v: string[]) => void,
    item: string,
  ) => {
    setList(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item],
    );
  };

  const handleSubmit = async (status: "published" | "draft") => {
    const finalName = (slug || displayName)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!displayName.trim() || !finalName) {
      toast.error("Please enter an agent name.");
      return;
    }

    const saved = editingAgent
      ? updateUCAgent(
          editingAgent.name,
          {
            display_name: displayName.trim(),
            description: description.trim(),
            model,
            tool_groups: selectedTools,
            skills: selectedSkills,
            soul: soul.trim(),
            thinking_enabled: true,
          },
          { department, status },
        )
      : createUCAgent(
          {
            name: finalName,
            display_name: displayName.trim(),
            description: description.trim(),
            model,
            tool_groups: selectedTools,
            skills: selectedSkills,
            soul: soul.trim(),
            thinking_enabled: true,
          },
          { department, status },
        );

    await queryClient.invalidateQueries({ queryKey: ["agents"] });
    if (saved) {
      toast.success(
        status === "published"
          ? `Published "${saved.display_name ?? saved.name}" to UC-Flow Library`
          : `Saved "${saved.display_name ?? saved.name}" as Draft`,
      );
      onSaved(saved, status);
    }
  };

  const localModels = models.filter(
    (m) => m.provider === "vllm" || m.provider === "openai-compatible",
  );
  const cloudModels = models.filter(
    (m) => m.provider !== "vllm" && m.provider !== "openai-compatible",
  );

  return (
    <div className="space-y-5">
      {!editingAgent && (
        <div className="border-primary/20 bg-primary/[0.04] rounded-xl border p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-primary">
            <SparklesIcon className="size-3.5 text-[var(--uc-gold-strong)]" />
            <span>Start from a UC Research Template</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {AGENT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="border-border bg-background hover:border-primary hover:text-primary rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Agent Display Name
          <Input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g., UC Thesis Literature Assistant"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          UC College / Department
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          >
            {UC_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Default Inference Model
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="border-input bg-background h-9 rounded-md border px-3 text-sm"
          >
            {localModels.length > 0 && (
              <optgroup label="UC Local vLLM (On-Premise Privacy)">
                {localModels.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.display_name || m.name}
                  </option>
                ))}
              </optgroup>
            )}
            {cloudModels.length > 0 && (
              <optgroup label="Cloud APIs">
                {cloudModels.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.display_name || m.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Agent Identifier (Slug)
          <Input
            value={slug}
            disabled={Boolean(editingAgent)}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="uc-thesis-assistant"
            className="font-mono text-xs"
          />
        </label>
      </div>

      <label className="grid gap-1.5 text-sm font-medium">
        Short Description
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what faculty or students can use this sub-agent for…"
        />
      </label>

      <div className="space-y-2">
        <span className="text-sm font-medium">Sandbox &amp; Tool Capabilities</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {TOOL_OPTIONS.map((tool) => {
            const active = selectedTools.includes(tool.id);
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() =>
                  toggleItem(selectedTools, setSelectedTools, tool.id)
                }
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{tool.label}</span>
                {active && <CheckIcon className="size-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">
          Attached Markdown Skills (SKILL.md)
        </span>
        <div className="flex flex-wrap gap-2">
          {allSkills.map((sk) => {
            const active = selectedSkills.includes(sk.name);
            return (
              <button
                key={sk.name}
                type="button"
                onClick={() =>
                  toggleItem(selectedSkills, setSelectedSkills, sk.name)
                }
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{sk.name}</span>
                {sk.category === "custom" && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "h-4 px-1 text-[9px]",
                      active && "border-white/40 text-white",
                    )}
                  >
                    UC
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <label className="grid gap-1.5 text-sm font-medium">
        Role &amp; System Instructions (No Code Required)
        <Textarea
          rows={5}
          value={soul}
          onChange={(e) => setSoul(e.target.value)}
          placeholder="Write plain-English instructions for how this agent should research, cite sources, and format its deliverables…"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : (
          <div className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
            <GlobeIcon className="size-3.5" />
            <span>Published agents are immediately available to UC teams.</span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleSubmit("draft")}
          >
            <SaveIcon className="mr-1.5 size-4" />
            Save Draft
          </Button>
          <Button type="button" onClick={() => void handleSubmit("published")}>
            <SendIcon className="mr-1.5 size-4" />
            Publish Sub-Agent
          </Button>
        </div>
      </div>
    </div>
  );
}

export function UCAgentBuilderDialog({
  open,
  onOpenChange,
  editingAgent,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAgent?: Agent | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BotIcon className="text-primary size-5" />
            <span>
              {editingAgent
                ? `Edit Sub-Agent: ${editingAgent.display_name ?? editingAgent.name}`
                : "Create UC Custom Sub-Agent"}
            </span>
          </DialogTitle>
          <DialogDescription>
            Configure a specialized research sub-agent with local vLLM routing,
            sandbox tools, and institutional Markdown skills — no coding
            required.
          </DialogDescription>
        </DialogHeader>
        <UCAgentBuilderForm
          editingAgent={editingAgent}
          onCancel={() => onOpenChange(false)}
          onSaved={() => onOpenChange(false)}
        />
        <DialogFooter className="sr-only" />
      </DialogContent>
    </Dialog>
  );
}
