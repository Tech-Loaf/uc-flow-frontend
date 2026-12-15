"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { UCCrestMark } from "@/components/branding/uc-brand";
import { useI18n } from "@/core/i18n/hooks";
import { cn } from "@/lib/utils";

import { AuroraText } from "../ui/aurora-text";

function WelcomeDescription({ children }: { children: string }) {
  return (
    <p className="max-w-2xl text-wrap break-words whitespace-pre-line">
      {children}
    </p>
  );
}

export function Welcome({
  className,
  mode,
}: {
  className?: string;
  mode?: "ultra" | "pro" | "thinking" | "flash";
}) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const isUltra = useMemo(() => mode === "ultra", [mode]);
  const colors = useMemo(() => {
    if (isUltra) {
      return ["#0b4a23", "#d4af37", "#1e944c"];
    }
    return ["var(--uc-green)", "var(--uc-gold-strong)", "var(--uc-green)"];
  }, [isUltra]);

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-full flex-col items-center justify-center gap-3 px-4 py-4 text-center sm:px-8",
        className,
      )}
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--uc-gold)]/40 bg-[var(--uc-green-soft)] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[var(--uc-green-strong)] uppercase dark:bg-[var(--uc-green-soft)] dark:text-[var(--uc-gold)]">
        <UCCrestMark size={16} className="h-4 w-auto" />
        <span>University of the Cordilleras · Research &amp; Innovation</span>
      </div>

      <div className="font-landing-serif max-w-full text-2xl font-semibold tracking-tight sm:text-3xl">
        {searchParams.get("mode") === "skill" ? (
          <span>{t.welcome.createYourOwnSkill}</span>
        ) : (
          <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
            <AuroraText colors={colors}>{t.welcome.greeting}</AuroraText>
          </div>
        )}
      </div>
      {searchParams.get("mode") === "skill" ? (
        <div className="text-muted-foreground max-w-full text-sm">
          <WelcomeDescription>
            {t.welcome.createYourOwnSkillDescription}
          </WelcomeDescription>
        </div>
      ) : (
        <div className="text-muted-foreground max-w-full text-sm">
          <WelcomeDescription>{t.welcome.description}</WelcomeDescription>
        </div>
      )}
    </div>
  );
}
