import type { ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Card } from "./Card";
import { Button } from "./Button";

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-[14px] border border-line bg-surface p-5 flex flex-col gap-3"
        >
          <div className="h-4 w-2/5 rounded bg-surface-sunk" />
          <div className="h-3.5 w-4/5 rounded bg-surface-sunk" />
          <div className="h-3.5 w-3/5 rounded bg-surface-sunk" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card tone="sunk" className="flex flex-col items-start gap-2.5 border-dashed border-line-strong">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-2 max-w-prose">{description}</p>
      {action ? <div className="pt-1">{action}</div> : null}
    </Card>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card tone="crisis" role="alert" className="flex flex-col items-start gap-3">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="h-5 w-5 text-crisis shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm font-medium text-ink">{message}</p>
      </div>
      {onRetry ? (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
      ) : null}
    </Card>
  );
}

