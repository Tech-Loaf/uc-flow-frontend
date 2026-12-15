"use client";

import {
  CheckIcon,
  Code2Icon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  FileBarChart2Icon,
  FileCode2Icon,
  FileTextIcon,
  Maximize2Icon,
  Minimize2Icon,
  TerminalSquareIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { writeTextToClipboard } from "@/core/clipboard";
import {
  getUCArtifactContent,
  getUCThreadArtifactsMap,
  resolveUCPdfBytes,
  useUCPrototypeSnapshot,
  useUCThreadTelemetry,
} from "@/core/uc-prototype/store";
import { cn } from "@/lib/utils";

import type { DeliverableTabKind } from "./uc-sandbox-status-bar";

function basename(path: string): string {
  return path.split("/").pop() ?? path;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function UCDeliverablesPanel({
  threadId,
  artifacts,
  activeTab,
  onTabChange,
  onClose,
  className,
}: {
  threadId: string;
  artifacts: readonly string[];
  activeTab: DeliverableTabKind;
  onTabChange: (tab: DeliverableTabKind) => void;
  onClose: () => void;
  className?: string;
}) {
  // Subscribe to prototype store updates so newly generated deliverables appear live.
  useUCPrototypeSnapshot();
  const telemetry = useUCThreadTelemetry(threadId);
  const artifactMap = getUCThreadArtifactsMap(threadId);

  const allPaths = useMemo(() => {
    const merged = new Set<string>([...artifacts, ...Object.keys(artifactMap)]);
    return Array.from(merged);
  }, [artifacts, artifactMap]);

  const mdFiles = useMemo(
    () => allPaths.filter((p) => p.toLowerCase().endsWith(".md")),
    [allPaths],
  );
  const pdfFiles = useMemo(
    () => allPaths.filter((p) => p.toLowerCase().endsWith(".pdf")),
    [allPaths],
  );
  const plotFiles = useMemo(
    () => allPaths.filter((p) => /\.(svg|png|jpg|jpeg|webp)$/i.test(p)),
    [allPaths],
  );
  const codeFiles = useMemo(
    () =>
      allPaths.filter(
        (p) =>
          !p.toLowerCase().endsWith(".md") &&
          !p.toLowerCase().endsWith(".pdf") &&
          !/\.(svg|png|jpg|jpeg|webp)$/i.test(p),
      ),
    [allPaths],
  );

  const [selectedMd, setSelectedMd] = useState<string>("");
  const [selectedPdf, setSelectedPdf] = useState<string>("");
  const [selectedPlot, setSelectedPlot] = useState<string>("");
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [mdRawMode, setMdRawMode] = useState(false);
  const [plotZoomed, setPlotZoomed] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentMd =
    selectedMd && mdFiles.includes(selectedMd) ? selectedMd : (mdFiles[0] ?? "");
  const currentPdf =
    selectedPdf && pdfFiles.includes(selectedPdf)
      ? selectedPdf
      : (pdfFiles[0] ?? "");
  const currentPlot =
    selectedPlot && plotFiles.includes(selectedPlot)
      ? selectedPlot
      : (plotFiles[0] ?? "");
  const currentCode =
    selectedCode && codeFiles.includes(selectedCode)
      ? selectedCode
      : (codeFiles[0] ?? "");

  const mdContent = currentMd
    ? (getUCArtifactContent(threadId, currentMd) ?? "")
    : "";
  const plotContent = currentPlot
    ? (getUCArtifactContent(threadId, currentPlot) ?? "")
    : "";
  const codeContent = currentCode
    ? (getUCArtifactContent(threadId, currentCode) ?? "")
    : "";

  // Build real inline PDF blob URL for native browser PDF viewing
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const pdfRawMeta = currentPdf
    ? (getUCArtifactContent(threadId, currentPdf) ?? "")
    : "";

  useEffect(() => {
    if (!currentPdf) {
      setPdfBlobUrl(null);
      return;
    }
    const bytes = resolveUCPdfBytes(threadId, currentPdf);
    if (!bytes) {
      setPdfBlobUrl(null);
      return;
    }
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    setPdfBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [threadId, currentPdf, pdfRawMeta]);

  const plotDataUrl = useMemo(() => {
    if (!plotContent) return null;
    if (plotContent.trim().startsWith("<svg")) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(plotContent)}`;
    }
    return null;
  }, [plotContent]);

  const pdfLines = useMemo(() => {
    if (!pdfRawMeta.startsWith("__UC_PDF__:")) return [];
    return pdfRawMeta.slice("__UC_PDF__:".length).split("|");
  }, [pdfRawMeta]);

  const handleCopyMarkdown = async () => {
    if (!mdContent) return;
    await writeTextToClipboard(mdContent);
    setCopied(true);
    toast.success("Copied Markdown report to clipboard");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <aside
      className={cn(
        "border-border bg-card flex h-full min-h-0 w-full flex-col border-l",
        className,
      )}
    >
      {/* Header */}
      <div className="border-border flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="size-2 rounded-full bg-[var(--uc-gold)]" />
          <h2 className="truncate text-sm font-semibold">
            Research Deliverables
          </h2>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {allPaths.length} files
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={onClose}
          aria-label="Close deliverables preview"
        >
          <XIcon className="size-4" />
        </Button>
      </div>

      {/* Direct Preview Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => onTabChange(v as DeliverableTabKind)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="border-border bg-muted/35 shrink-0 border-b px-3 py-2">
          <TabsList className="grid h-9 w-full grid-cols-4">
            <TabsTrigger value="markdown" className="gap-1.5 text-xs">
              <FileTextIcon className="size-3.5" />
              <span>Markdown</span>
              {mdFiles.length > 0 && (
                <span className="font-mono text-[10px] opacity-70">
                  ({mdFiles.length})
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="pdf" className="gap-1.5 text-xs">
              <FileTextIcon className="size-3.5 text-[var(--uc-gold-strong)]" />
              <span>PDF</span>
              {pdfFiles.length > 0 && (
                <span className="font-mono text-[10px] opacity-70">
                  ({pdfFiles.length})
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="plots" className="gap-1.5 text-xs">
              <FileBarChart2Icon className="size-3.5" />
              <span>Plots</span>
              {plotFiles.length > 0 && (
                <span className="font-mono text-[10px] opacity-70">
                  ({plotFiles.length})
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="sandbox" className="gap-1.5 text-xs">
              <TerminalSquareIcon className="size-3.5" />
              <span>Sandbox</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: MARKDOWN */}
        <TabsContent
          value="markdown"
          className="mt-0 flex min-h-0 flex-1 flex-col"
        >
          {mdFiles.length === 0 ? (
            <EmptyDeliverable message="No Markdown manuscripts generated in this thread yet. Run a research prompt to generate one." />
          ) : (
            <>
              <div className="border-border flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {mdFiles.map((file) => (
                    <button
                      key={file}
                      type="button"
                      onClick={() => setSelectedMd(file)}
                      className={cn(
                        "rounded-md px-2 py-1 font-mono text-xs transition-colors",
                        file === currentMd
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {basename(file)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() => setMdRawMode((r) => !r)}
                  >
                    {mdRawMode ? (
                      <>
                        <EyeIcon className="size-3.5" />
                        <span>Preview</span>
                      </>
                    ) : (
                      <>
                        <Code2Icon className="size-3.5" />
                        <span>Raw</span>
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() => void handleCopyMarkdown()}
                  >
                    {copied ? (
                      <CheckIcon className="text-primary size-3.5" />
                    ) : (
                      <CopyIcon className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() =>
                      triggerDownload(
                        new Blob([mdContent], { type: "text/markdown" }),
                        basename(currentMd),
                      )
                    }
                  >
                    <DownloadIcon className="size-3.5" />
                    <span>.md</span>
                  </Button>
                </div>
              </div>
              <ScrollArea className="min-h-0 flex-1 [&_[data-radix-scroll-area-viewport]>div]:!block">
                <div className="min-w-0 p-5 break-words">
                  {mdRawMode ? (
                    <pre className="bg-muted/50 overflow-x-auto rounded-lg border p-4 font-mono text-xs leading-6 whitespace-pre-wrap">
                      {mdContent}
                    </pre>
                  ) : (
                    <div className="prose prose-sm dark:prose-invert max-w-none break-words [&_table]:block [&_table]:overflow-x-auto">
                      <Streamdown>{mdContent}</Streamdown>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}
        </TabsContent>

        {/* TAB 2: PDF */}
        <TabsContent value="pdf" className="mt-0 flex min-h-0 flex-1 flex-col">
          {pdfFiles.length === 0 ? (
            <EmptyDeliverable message="No PDF deliverables generated in this thread yet." />
          ) : (
            <>
              <div className="border-border flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {pdfFiles.map((file) => (
                    <button
                      key={file}
                      type="button"
                      onClick={() => setSelectedPdf(file)}
                      className={cn(
                        "rounded-md px-2 py-1 font-mono text-xs transition-colors",
                        file === currentPdf
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {basename(file)}
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1.5 px-2.5 text-xs"
                  onClick={() => {
                    const bytes = resolveUCPdfBytes(threadId, currentPdf);
                    if (bytes) {
                      triggerDownload(
                        new Blob([bytes.buffer as ArrayBuffer], {
                          type: "application/pdf",
                        }),
                        basename(currentPdf),
                      );
                    }
                  }}
                >
                  <DownloadIcon className="size-3.5" />
                  <span>Download PDF</span>
                </Button>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
                {pdfBlobUrl && (
                  <div className="border-border bg-muted/30 min-h-[380px] flex-1 overflow-hidden rounded-xl border shadow-sm">
                    <iframe
                      title={basename(currentPdf)}
                      src={pdfBlobUrl}
                      className="h-full min-h-[380px] w-full"
                    />
                  </div>
                )}

                {pdfLines.length > 0 && (
                  <div className="border-border bg-background rounded-xl border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                        UC Institutional PDF Brief Summary
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        PDF 1.4
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold">{pdfLines[0]}</h3>
                    <ul className="text-muted-foreground mt-2 space-y-1 text-xs">
                      {pdfLines.slice(1).map((line, i) => (
                        <li key={i}>• {line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </TabsContent>

        {/* TAB 3: DATA PLOTS */}
        <TabsContent
          value="plots"
          className="mt-0 flex min-h-0 flex-1 flex-col"
        >
          {plotFiles.length === 0 ? (
            <EmptyDeliverable message="No data plots or visualizations generated in this thread yet." />
          ) : (
            <>
              <div className="border-border flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {plotFiles.map((file) => (
                    <button
                      key={file}
                      type="button"
                      onClick={() => setSelectedPlot(file)}
                      className={cn(
                        "rounded-md px-2 py-1 font-mono text-xs transition-colors",
                        file === currentPlot
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {basename(file)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() => setPlotZoomed((z) => !z)}
                  >
                    {plotZoomed ? (
                      <Minimize2Icon className="size-3.5" />
                    ) : (
                      <Maximize2Icon className="size-3.5" />
                    )}
                    <span>{plotZoomed ? "Fit" : "Zoom"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 px-2 text-xs"
                    onClick={() =>
                      triggerDownload(
                        new Blob([plotContent], { type: "image/svg+xml" }),
                        basename(currentPlot),
                      )
                    }
                  >
                    <DownloadIcon className="size-3.5" />
                    <span>.svg</span>
                  </Button>
                </div>
              </div>
              <ScrollArea className="min-h-0 flex-1">
                <div className="p-4">
                  {plotDataUrl ? (
                    <div className="border-border overflow-x-auto rounded-xl border bg-white p-3 shadow-sm">
                      <img
                        src={plotDataUrl}
                        alt={basename(currentPlot)}
                        className={cn(
                          "mx-auto h-auto rounded-lg transition-all",
                          plotZoomed ? "min-w-[820px]" : "w-full",
                        )}
                      />
                    </div>
                  ) : (
                    <EmptyDeliverable message="Unable to decode plot preview." />
                  )}
                  <p className="text-muted-foreground mt-3 font-mono text-[11px]">
                    Path: {currentPlot} · Generated inside UC-Flow Python Sandbox
                  </p>
                </div>
              </ScrollArea>
            </>
          )}
        </TabsContent>

        {/* TAB 4: SANDBOX FILES & TERMINAL LOGS */}
        <TabsContent
          value="sandbox"
          className="mt-0 flex min-h-0 flex-1 flex-col"
        >
          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-4 p-4">
              {/* Terminal Log Stream */}
              <div className="overflow-hidden rounded-xl border border-[#24362b] bg-[#0e1712] text-[#e4f0e8]">
                <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 font-mono text-[11px]">
                  <span className="flex items-center gap-2 text-[#e8c149]">
                    <TerminalSquareIcon className="size-3.5" />
                    <span>{telemetry?.sandboxImage ?? "uc-flow/aio-sandbox"}</span>
                  </span>
                  <span className="text-emerald-400">
                    {telemetry?.sandboxState ?? "idle"}
                  </span>
                </div>
                <div className="space-y-1.5 p-3.5 font-mono text-xs">
                  {(telemetry?.logs ?? []).length === 0 ? (
                    <p className="text-white/50">
                      $ Waiting for sandbox execution events…
                    </p>
                  ) : (
                    telemetry!.logs.map((entry) => (
                      <div key={entry.id} className="flex gap-2 leading-5">
                        <span className="shrink-0 text-white/35">
                          [{entry.timestamp}]
                        </span>
                        <span
                          className={cn(
                            "break-all",
                            entry.stream === "command" && "text-[#f2cf66]",
                            entry.stream === "success" && "text-emerald-400",
                            entry.stream === "info" && "text-sky-300",
                            entry.stream === "stdout" && "text-white/85",
                          )}
                        >
                          {entry.stream === "command" ? "$ " : ""}
                          {entry.text}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Sandbox Scripts / Workspace Files */}
              {codeFiles.length > 0 && (
                <div className="border-border rounded-xl border">
                  <div className="border-border flex items-center justify-between border-b px-3.5 py-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      <FileCode2Icon className="text-primary size-3.5" />
                      <span>Workspace Scripts</span>
                    </span>
                    <div className="flex gap-1">
                      {codeFiles.map((file) => (
                        <button
                          key={file}
                          type="button"
                          onClick={() => setSelectedCode(file)}
                          className={cn(
                            "rounded px-2 py-0.5 font-mono text-[11px]",
                            file === currentCode
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {basename(file)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <pre className="bg-muted/35 overflow-x-auto p-3.5 font-mono text-xs leading-5">
                    {codeContent}
                  </pre>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </aside>
  );
}

function EmptyDeliverable({ message }: { message: string }) {
  return (
    <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center p-8 text-center text-sm">
      <p className="max-w-xs leading-6">{message}</p>
    </div>
  );
}
