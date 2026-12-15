"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2Icon,
  Code2Icon,
  EyeIcon,
  FileTextIcon,
  SaveIcon,
  SendIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { UCSkillDocument } from "@/core/uc-prototype/seed-data";
import {
  deleteUCSkillDocument,
  saveUCSkillDocument,
} from "@/core/uc-prototype/store";

const SKILL_TEMPLATES = [
  {
    label: "CHED Proposal",
    name: "uc-ched-concept-note",
    department: "Research & Innovation Center",
    description:
      "Drafts CHED-aligned institutional research concept notes with RRL, objectives, and budget.",
    triggers: "CHED, concept note, grant, proposal",
    instructions: `## When to Activate
Use when UC faculty or researchers request a CHED/DOST concept note or funding proposal.

## Step-by-Step Workflow
1. Frame the problem statement around Cordillera Administrative Region (CAR) priorities.
2. Outline 3 SMART objectives and a reproducible methodology.
3. Generate a structured PHP Line-Item Budget table and 12-month Gantt timeline.

## Deliverables
- Save manuscript to \`/mnt/user-data/outputs/concept-note.md\`
- Generate executive PDF brief`,
  },
  {
    label: "APA 7th Auditor",
    name: "uc-apa7-thesis-audit",
    department: "UC Graduate School",
    description:
      "Checks graduate theses for APA 7th citation consistency, DOIs, and UC Thesis Manual formatting.",
    triggers: "APA 7, thesis check, bibliography, references",
    instructions: `## Purpose
Audit academic drafts for University of the Cordilleras Graduate School compliance.

## Checklist
- Verify every in-text citation appears in the References section.
- Convert bare URLs into clean DOI hyperlinks where available.
- Flag passive-voice methodology gaps and formatting inconsistencies.`,
  },
  {
    label: "Survey Data Plotter",
    name: "uc-survey-plotter",
    department: "CITCS Analytics Lab",
    description:
      "Analyzes uploaded CSV survey datasets in Python and emits UC Forest Green & Gold SVG charts.",
    triggers: "survey, likert, plot, chart, statistics",
    instructions: `## Execution Steps
1. Load CSV files from \`/mnt/user-data/uploads/\`.
2. Compute mean, SD, Cronbach's alpha, and subgroup comparisons in Python.
3. Export publication-ready SVG plots styled in UC Forest Green (#0B4A23) and Heritage Gold (#D4AF37).`,
  },
];

function buildSkillMarkdown({
  name,
  description,
  department,
  triggers,
  instructions,
}: {
  name: string;
  description: string;
  department: string;
  triggers: string;
  instructions: string;
}) {
  const triggerList = triggers
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return `---
name: ${name || "uc-custom-skill"}
description: ${description || "Custom institutional research workflow for UC-Flow."}
category: custom
department: ${department || "University of the Cordilleras"}
license: UC Institutional${
    triggerList.length > 0
      ? `\ntriggers:\n${triggerList.map((t) => `  - "${t}"`).join("\n")}`
      : ""
  }
---

# ${name || "UC Custom Research Skill"}

${instructions.trim() || "## Instructions\nDescribe step-by-step instructions for the UC-Flow agent."}
`;
}

export function UCSkillBuilderDialog({
  open,
  onOpenChange,
  editingSkill,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSkill?: UCSkillDocument | null;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("Research & Innovation Center");
  const [description, setDescription] = useState("");
  const [triggers, setTriggers] = useState("");
  const [instructions, setInstructions] = useState("");
  const [rawOverride, setRawOverride] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"rendered" | "raw">("rendered");

  useEffect(() => {
    if (!open) return;
    if (editingSkill) {
      setName(editingSkill.name);
      setDepartment(editingSkill.department ?? "University of the Cordilleras");
      setDescription(editingSkill.description);
      setTriggers((editingSkill.triggerHints ?? []).join(", "));
      const bodyMatch = /^---[\s\S]*?---\s*/.exec(editingSkill.content);
      setInstructions(
        bodyMatch
          ? editingSkill.content.slice(bodyMatch[0].length).trim()
          : editingSkill.content,
      );
      setRawOverride(null);
    } else {
      setName("");
      setDepartment("Research & Innovation Center");
      setDescription("");
      setTriggers("");
      setInstructions("");
      setRawOverride(null);
    }
  }, [open, editingSkill]);

  const slug = useMemo(
    () =>
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, ""),
    [name],
  );

  const generatedMarkdown = useMemo(
    () =>
      buildSkillMarkdown({
        name: slug || "uc-custom-skill",
        description,
        department,
        triggers,
        instructions,
      }),
    [slug, description, department, triggers, instructions],
  );

  const finalMarkdown = rawOverride ?? generatedMarkdown;
  const frontmatterValid =
    finalMarkdown.startsWith("---") &&
    finalMarkdown.includes("name:") &&
    finalMarkdown.includes("description:");

  const applyTemplate = (tpl: (typeof SKILL_TEMPLATES)[number]) => {
    setName(tpl.name);
    setDepartment(tpl.department);
    setDescription(tpl.description);
    setTriggers(tpl.triggers);
    setInstructions(tpl.instructions);
    setRawOverride(null);
  };

  const handleSave = async (status: "published" | "draft") => {
    if (!slug) {
      toast.error("Please provide a Skill Name.");
      return;
    }
    if (!description.trim()) {
      toast.error("Please provide a short description for this skill.");
      return;
    }

    saveUCSkillDocument({
      name: slug,
      description: description.trim(),
      category: "custom",
      license: "UC Institutional",
      enabled: status === "published",
      editable: true,
      status,
      department: department.trim() || "University of the Cordilleras",
      triggerHints: triggers
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      content: finalMarkdown,
      updatedAt: new Date().toISOString(),
    });

    await queryClient.invalidateQueries({ queryKey: ["skills"] });
    toast.success(
      status === "published"
        ? `Published skill "${slug}" (SKILL.md) to UC-Flow Workspace`
        : `Saved skill "${slug}" as Draft`,
    );
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!editingSkill) return;
    deleteUCSkillDocument(editingSkill.name);
    await queryClient.invalidateQueries({ queryKey: ["skills"] });
    toast.success(`Deleted custom skill "${editingSkill.name}"`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88vh] max-h-[820px] flex-col gap-4 overflow-hidden sm:max-w-5xl">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <FileTextIcon className="text-primary size-5" />
            <span>
              {editingSkill
                ? `Edit Custom Skill: ${editingSkill.name}`
                : "UC Custom Markdown Skills Studio (SKILL.md)"}
            </span>
          </DialogTitle>
          <DialogDescription>
            Build reusable institutional Markdown skills without coding. Live
            YAML frontmatter and Markdown preview update automatically.
          </DialogDescription>
        </DialogHeader>

        {/* Split-pane Builder + Live SKILL.md Preview */}
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
          {/* LEFT: Guided No-Code Form */}
          <ScrollArea className="border-border min-h-0 rounded-xl border p-4">
            <div className="space-y-4 pr-2">
              {!editingSkill && (
                <div className="border-primary/20 bg-primary/[0.04] rounded-lg border p-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <SparklesIcon className="size-3.5 text-[var(--uc-gold-strong)]" />
                    <span>UC Starter Templates</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.name}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className="border-border bg-background hover:border-primary hover:text-primary rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-medium">
                  Skill Name (Slug)
                  <Input
                    value={name}
                    disabled={Boolean(editingSkill)}
                    onChange={(e) => {
                      setName(e.target.value);
                      setRawOverride(null);
                    }}
                    placeholder="e.g., uc-ethics-checklist"
                    className="font-mono text-xs"
                  />
                </label>
                <label className="grid gap-1 text-xs font-medium">
                  UC College / Unit
                  <Input
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      setRawOverride(null);
                    }}
                    placeholder="Research & Innovation Center"
                  />
                </label>
              </div>

              <label className="grid gap-1 text-xs font-medium">
                Short Description (Used for automatic skill discovery)
                <Textarea
                  rows={2}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setRawOverride(null);
                  }}
                  placeholder="Explain when UC-Flow should activate this skill…"
                />
              </label>

              <label className="grid gap-1 text-xs font-medium">
                Trigger Keywords (comma-separated)
                <Input
                  value={triggers}
                  onChange={(e) => {
                    setTriggers(e.target.value);
                    setRawOverride(null);
                  }}
                  placeholder="CHED, APA 7th, thesis, literature matrix"
                />
              </label>

              <label className="grid gap-1 text-xs font-medium">
                Workflow Instructions (Markdown supported)
                <Textarea
                  rows={10}
                  value={instructions}
                  onChange={(e) => {
                    setInstructions(e.target.value);
                    setRawOverride(null);
                  }}
                  placeholder="Write step-by-step instructions, checklists, and required output files…"
                  className="font-mono text-xs leading-5"
                />
              </label>
            </div>
          </ScrollArea>

          {/* RIGHT: Live SKILL.md Preview & Raw Editor */}
          <div className="border-border bg-muted/20 flex min-h-0 flex-col overflow-hidden rounded-xl border">
            <div className="border-border bg-card flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold">
                  skills/custom/{slug || "new-skill"}/SKILL.md
                </span>
                <Badge
                  variant={frontmatterValid ? "secondary" : "destructive"}
                  className="gap-1 font-mono text-[10px]"
                >
                  <CheckCircle2Icon className="size-3 text-primary" />
                  {frontmatterValid ? "Valid SKILL.md" : "Check YAML"}
                </Badge>
              </div>
              <Tabs
                value={previewTab}
                onValueChange={(v) => setPreviewTab(v as "rendered" | "raw")}
              >
                <TabsList className="h-7">
                  <TabsTrigger value="rendered" className="h-6 gap-1 px-2 text-xs">
                    <EyeIcon className="size-3" />
                    Preview
                  </TabsTrigger>
                  <TabsTrigger value="raw" className="h-6 gap-1 px-2 text-xs">
                    <Code2Icon className="size-3" />
                    Raw MD
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <Tabs
              value={previewTab}
              className="flex min-h-0 flex-1 flex-col"
            >
              <TabsContent
                value="rendered"
                className="mt-0 flex min-h-0 flex-1 flex-col"
              >
                <ScrollArea className="min-h-0 flex-1 p-4">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <Streamdown>{finalMarkdown}</Streamdown>
                  </div>
                </ScrollArea>
              </TabsContent>
              <TabsContent
                value="raw"
                className="mt-0 flex min-h-0 flex-1 flex-col p-3"
              >
                <Textarea
                  value={finalMarkdown}
                  onChange={(e) => setRawOverride(e.target.value)}
                  className="bg-background min-h-0 flex-1 resize-none font-mono text-xs leading-5"
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div>
            {editingSkill && editingSkill.editable && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => void handleDelete()}
              >
                <Trash2Icon className="mr-1.5 size-4" />
                Delete Skill
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleSave("draft")}
            >
              <SaveIcon className="mr-1.5 size-4" />
              Save Draft
            </Button>
            <Button
              type="button"
              onClick={() => void handleSave("published")}
            >
              <SendIcon className="mr-1.5 size-4" />
              Publish Skill
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
