import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { patientsApi } from "../../api/endpoints";
import { PatientShell } from "../../components/layout/AppShells";
import { AssessmentCard } from "../../components/domain/AssessmentCard";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { Button } from "../../components/ui/Button";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function AssessmentsPage() {
  useSafeTitle("assessments");
  const [filter, setFilter] = useState<"all" | "completed" | "progress">("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const isCompletedParam =
    filter === "completed" ? true : filter === "progress" ? false : undefined;

  const query = useQuery({
    queryKey: ["patient", "assessments", filter, page],
    queryFn: () =>
      patientsApi.listAssessments({
        page,
        page_size: pageSize,
        is_completed: isCompletedParam,
      }),
  });

  const items = query.data ?? [];

  return (
    <PatientShell title="History">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-semibold text-ink">Assessment history</h1>
            <p className="text-sm text-ink-2">
              Patient-safe summaries of your screening check-ins.
            </p>
          </div>
          <Link to="/patient/chat" className="no-underline">
            <Button variant="primary" size="sm">
              Start new check-in
            </Button>
          </Link>
        </div>

        <ScreeningDisclaimer />

        <div className="flex gap-2" role="group" aria-label="Filter assessments">
          {(
            [
              ["all", "All"],
              ["completed", "Completed"],
              ["progress", "In progress"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                setPage(1);
              }}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-medium cursor-pointer transition-colors",
                filter === value
                  ? "bg-sage border-sage text-on-sage"
                  : "bg-surface border-line-strong text-ink-2 hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No check-ins yet"
            description="Start a calm screening check-in with PIA whenever you feel ready."
            action={
              <Link to="/patient/consent" className="no-underline">
                <Button variant="primary" size="sm">
                  Start check-in
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <AssessmentCard key={item.id} item={item} />
            ))}
            <Pagination
              page={page}
              pageSize={pageSize}
              itemCount={items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </PatientShell>
  );
}

