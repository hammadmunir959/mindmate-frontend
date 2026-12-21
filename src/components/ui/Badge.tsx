import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type BadgeTone = "neutral" | "sage" | "amber" | "crisis" | "slate";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-surface-sunk text-ink-2 border-line",
  sage: "bg-sage-soft text-sage border-sage-line",
  amber: "bg-amber-soft text-amber border-amber-line",
  crisis: "bg-crisis-soft text-crisis border-crisis-line",
  slate: "bg-slate-soft text-slate border-slate-line",
};

interface BadgeProps {
  tone?: BadgeTone;
  mono?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", mono, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        mono && "font-mono text-[11px]",
        className,
      )}
    >
      {children}
    </span>
  );
}

