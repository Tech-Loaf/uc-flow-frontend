"use client";

import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Official University of the Cordilleras Seal.
 * Asset stored at `public/branding/uc-official-seal.png`.
 */
const UC_SEAL_ASPECT_RATIO = 1920 / 2485;

export function UCCrestMark({
  className,
  size = 32,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <Image
      src="/branding/uc-official-seal.png"
      alt="University of the Cordilleras Official Seal"
      width={Math.round(size * UC_SEAL_ASPECT_RATIO)}
      height={size}
      priority
      className={cn(
        "w-auto shrink-0 object-contain dark:rounded-md dark:bg-white/95 dark:p-0.5",
        className,
      )}
    />
  );
}

export function UCFlowWordmark({
  className,
  compact = false,
  showSubtitle = false,
}: {
  className?: string;
  compact?: boolean;
  showSubtitle?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <UCCrestMark
        className={compact ? "h-7 w-auto" : "h-8 w-auto"}
        size={compact ? 28 : 32}
      />
      <span className="flex flex-col leading-none">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "font-landing-serif font-semibold tracking-[-0.02em]",
              compact ? "text-base" : "text-xl",
            )}
          >
            UC-Flow
          </span>
          {!compact && (
            <span className="rounded-full border border-[var(--uc-gold)]/55 bg-[var(--uc-gold)]/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[var(--uc-green-strong)] uppercase dark:text-[var(--uc-gold)]">
              UC
            </span>
          )}
        </span>
        {showSubtitle && (
          <span className="text-muted-foreground mt-0.5 text-[10px] font-medium tracking-wide">
            University of the Cordilleras
          </span>
        )}
      </span>
    </span>
  );
}

export function UCFlowLoader({
  label = "UC-Flow agent running…",
  className,
  compact = false,
}: {
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2.5",
        compact ? "text-xs" : "text-sm",
        className,
      )}
    >
      <span className="relative inline-flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full bg-[var(--uc-gold)]/35"
        />
        <UCCrestMark
          className={cn(
            "relative animate-pulse",
            compact ? "h-5 w-auto" : "h-6 w-auto",
          )}
          size={compact ? 20 : 24}
        />
      </span>
      <span className="text-muted-foreground font-medium">{label}</span>
    </div>
  );
}
