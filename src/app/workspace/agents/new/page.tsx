"use client";

import { ArrowLeftIcon, BotIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { UCAgentBuilderForm } from "@/components/workspace/agents/uc-agent-builder-dialog";

export default function NewAgentPage() {
  const router = useRouter();

  return (
    <div className="bg-background flex size-full flex-col overflow-hidden">
      <header className="border-border flex h-14 shrink-0 items-center justify-between gap-3 border-b px-6">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/workspace/agents")}
          >
            <ArrowLeftIcon className="mr-1.5 size-4" />
            Back to Agents
          </Button>
          <span className="text-muted-foreground/40">/</span>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BotIcon className="text-primary size-4" />
            <span>New UC Sub-Agent Builder</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="border-border bg-card mx-auto max-w-3xl rounded-2xl border p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            <h1 className="font-landing-serif text-2xl font-semibold tracking-tight">
              Build a Custom UC Research Sub-Agent
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Choose an institutional template or customize your own sub-agent
              with local UC vLLM routing, sandbox tools, and Markdown skills.
            </p>
          </div>
          <UCAgentBuilderForm
            onCancel={() => router.push("/workspace/agents")}
            onSaved={() => router.push("/workspace/agents")}
          />
        </div>
      </main>
    </div>
  );
}
