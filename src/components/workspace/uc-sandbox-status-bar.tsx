"use client";

import {
  ActivityIcon,
  BotIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  CpuIcon,
  FileBarChart2Icon,
  FileTextIcon,
  Loader2Icon,
  PanelRightIcon,
  TerminalSquareIcon,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useUCThreadTelemetry } from "@/core/uc-prototype/store";
import { cn } from "@/lib/utils";

export type DeliverableTabKind = "markdown" | "pdf" | "plots" | "sandbox";

export function UCSandboxStatusBar({
  threadId,
  artifacts,
  isStreaming,
  deliverablesOpen,
  onOpenDeliverables,
  className,
}: {
  threadId: string;
  artifacts: readonly string[];
  isStreaming: boolean;
  deliverablesOpen: boolean;
  onOpenDeliverables: (tab?: DeliverableTabKind) => void;
  className?: string;
}) {
  const telemetry = useUCThreadTelemetry(threadId);
  const [expanded, setExpanded] = useState(false);

  const mdCount = artifacts.filter((a) => a.toLowerCase().endsWith(".md")).length;
  const pdfCount = artifacts.filter((a) =>
    a.toLowerCase().endsWith(".pdf"),
  ).length;
  const plotCount = artifacts.filter((a) =>
    /\.(svg|png|jpg|jpeg|webp)$/i.test(a),
  ).length;

  const hasAnySignal = Boolean(telemetry) || artifacts.length > 0 || isStreaming;
  if (!hasAnySignal) return null;

  const sandboxState = isStreaming
    ? telemetry?.sandboxState ?? "running"
    : telemetry?.sandboxState ?? "completed";

  const subagents = telemetry?.subagents ?? [];
  const runningSubagents = subagents.filter(
    (s) => s.status === "running" || s.status === "queued",
  ).length;
  const completedSubagents = subagents.filter(
    (s) => s.status === "completed",
  ).length;

  const isRunning =
    isStreaming ||
    sandboxState === "running" ||
    sandboxState === "provisioning";

  return (
    <div
      className={cn(
        "border-border/80 bg-card/90 mx-auto w-full border-b px-4 py-2 backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left cluster: Sandbox Status + Active Sub-Agents */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium",
              isRunning
                ? "border-[var(--uc-gold)]/60 bg-[var(--uc-gold-soft)] text-[var(--uc-green-strong)] dark:text-[var(--uc-gold)]"
                : "border-primary/25 bg-primary/10 text-primary",
            )}
          >
            {isRunning ? (
              <Loader2Icon className="size-3.5 animate-spin text-[var(--uc-gold-strong)]" />
            ) : (
              <CheckCircle2Icon className="size-3.5 text-primary" />
            )}
            <span>
              {sandboxState === "provisioning"
                ? "Provisioning Sandbox…"
                : isRunning
                  ? "Sandbox Executing"
                  : "Sandbox Ready"}
            </span>
            {telemetry?.elapsedSeconds !== undefined && (
              <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                <ClockIcon className="size-3" />
                {telemetry.elapsedSeconds}s
              </span>
            )}
          </div>

          {subagents.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="border-border bg-muted/60 hover:bg-muted inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
            >
              <BotIcon className="text-primary size-3.5" />
              <span>
                {runningSubagents > 0
                  ? `${runningSubagents} Sub-Agent${runningSubagents > 1 ? "s" : ""} Active`
                  : `${completedSubagents}/${subagents.length} Sub-Agents Done`}
              </span>
              {expanded ? (
                <ChevronUpIcon className="text-muted-foreground size-3.5" />
              ) : (
                <ChevronDownIcon className="text-muted-foreground size-3.5" />
              )}
            </button>
          )}

          <span className="text-muted-foreground hidden items-center gap-1 font-mono text-[11px] xl:inline-flex">
            <CpuIcon className="size-3 text-[var(--uc-gold-strong)]" />
            <span>{telemetry?.sandboxImage ?? "uc-flow/aio-sandbox:2.0"}</span>
          </span>
        </div>

        {/* Right cluster: Direct Deliverable Preview Shortcuts */}
        <div className="flex flex-wrap items-center gap-1.5">
          {mdCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
              onClick={() => onOpenDeliverables("markdown")}
            >
              <FileTextIcon className="text-primary size-3.5" />
              <span>Markdown</span>
              <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                {mdCount}
              </Badge>
            </Button>
          )}
          {pdfCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
              onClick={() => onOpenDeliverables("pdf")}
            >
              <FileTextIcon className="size-3.5 text-[var(--uc-gold-strong)]" />
              <span>PDF</span>
              <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                {pdfCount}
              </Badge>
            </Button>
          )}
          {plotCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
              onClick={() => onOpenDeliverables("plots")}
            >
              <FileBarChart2Icon className="text-primary size-3.5" />
              <span>Data Plots</span>
              <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                {plotCount}
              </Badge>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={deliverablesOpen ? "default" : "outline"}
            className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
            onClick={() => onOpenDeliverables()}
          >
            <PanelRightIcon className="size-3.5" />
            <span>{deliverablesOpen ? "Hide Previews" : "Deliverables"}</span>
          </Button>
        </div>
      </div>

      {/* Expandable Parallel Sub-Agents Drawer */}
      {expanded && subagents.length > 0 && (
        <div className="border-border/70 mt-2.5 grid grid-cols-1 gap-2.5 border-t pt-2.5 md:grid-cols-3">
          {subagents.map((sa) => (
            <div
              key={sa.id}
              className="border-border bg-background/80 flex flex-col gap-1.5 rounded-lg border p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <ActivityIcon
                    className={cn(
                      "size-3.5 shrink-0",
                      sa.status === "running"
                        ? "animate-pulse text-[var(--uc-gold-strong)]"
                        : sa.status === "completed"
                          ? "text-primary"
                          : "text-muted-foreground",
                    )}
                  />
                  <span className="truncate text-xs font-semibold">
                    {sa.name}
                  </span>
                </div>
                <Badge
                  variant={sa.status === "completed" ? "secondary" : "outline"}
                  className="shrink-0 font-mono text-[10px] capitalize"
                >
                  {sa.status}
                </Badge>
              </div>
              <p className="text-muted-foreground line-clamp-1 text-[11px]">
                {sa.currentStep}
              </p>
              <Progress value={sa.progress} className="h-1.5" />
              <div className="text-muted-foreground flex items-center justify-between font-mono text-[10px]">
                <span className="truncate">{sa.model}</span>
                <span>{sa.elapsedSeconds}s</span>
              </div>
            </div>
          ))}
          {telemetry?.logs && telemetry.logs.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenDeliverables("sandbox")}
              className="text-primary hover:underline col-span-full inline-flex items-center gap-1.5 text-xs font-medium"
            >
              <TerminalSquareIcon className="size-3.5" />
              <span>
                Inspect full sandbox logs ({telemetry.logs.length} events)
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
