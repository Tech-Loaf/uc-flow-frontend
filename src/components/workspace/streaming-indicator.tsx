import { cn } from "@/lib/utils";

export function StreamingIndicator({
  className,
  size = "normal",
}: {
  className?: string;
  size?: "normal" | "sm";
}) {
  const dotSize = size === "sm" ? "w-1.5 h-1.5 mx-0.5" : "w-2 h-2 mx-1";

  return (
    <div className={cn("flex items-center", className)}>
      <div
        className={cn(
          dotSize,
          "animate-bouncing rounded-full bg-[var(--uc-green)] opacity-100 dark:bg-[var(--uc-green-strong)]",
        )}
      />
      <div
        className={cn(
          dotSize,
          "animate-bouncing rounded-full bg-[var(--uc-gold)] opacity-100 [animation-delay:0.2s]",
        )}
      />
      <div
        className={cn(
          dotSize,
          "animate-bouncing rounded-full bg-[var(--uc-green)] opacity-100 [animation-delay:0.4s] dark:bg-[var(--uc-green-strong)]",
        )}
      />
    </div>
  );
}
