import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

export type CardTone = "default" | "sunk" | "sage" | "amber" | "crisis" | "slate";

const toneClasses: Record<CardTone, string> = {
  default: "bg-surface border-line",
  sunk: "bg-surface-sunk border-line",
  sage: "bg-sage-soft border-sage-line",
  amber: "bg-amber-soft border-amber-line",
  crisis: "bg-crisis-soft border-crisis-line",
  slate: "bg-slate-soft border-slate-line",
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Card({ tone = "default", padding = "md", className, children, ...props }: CardProps) {
  const pad = padding === "sm" ? "p-4" : padding === "lg" ? "p-6 sm:p-8" : "p-5";
  return (
    <div
      className={cn("rounded-[14px] border min-w-0", toneClasses[tone], pad, className)}
      {...props}
    >
      {children}
    </div>
  );
}

