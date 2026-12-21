import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { forumApi } from "../../api/endpoints";
import type { ForumCategory } from "../../api/types";
import { PublicShell } from "../../components/layout/AppShells";
import { ForumQuestionCard } from "../../components/domain/ForumQuestionCard";
import { Button } from "../../components/ui/Button";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { FORUM_CATEGORIES, humanizeEnum } from "../../lib/enums";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function ForumListPage() {
  useSafeTitle("forum");
  const navigate = useNavigate();
  const [category, setCategory] = useState<ForumCategory | undefined>(undefined);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const query = useQuery({
    queryKey: ["public", "forum", category ?? "all", page],
    queryFn: () => forumApi.listQuestions({ category, page, page_size: pageSize }),
  });

  const questions = query.data?.questions ?? [];

  return (
    <PublicShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              Community forum
            </h1>
            <p className="text-sm text-ink-2 max-w-prose">
              Ask questions with an anonymous option. Replies come from verified, admin-approved
              specialists only.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate("/patient/forum/new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ask a question
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
          <button
            type="button"
            aria-pressed={category === undefined}
            onClick={() => {
              setCategory(undefined);
              setPage(1);
            }}
            className={cn(
              "min-h-10 rounded-full border px-4 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors",
              category === undefined
                ? "bg-sage border-sage text-on-sage"
                : "bg-surface border-line-strong text-ink-2 hover:text-ink",
            )}
          >
            All topics
          </button>
          {FORUM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors",
                category === cat
                  ? "bg-sage border-sage text-on-sage"
                  : "bg-surface border-line-strong text-ink-2 hover:text-ink",
              )}
            >
              {humanizeEnum(cat)}
            </button>
          ))}
        </div>

        {query.isLoading ? (
          <SkeletonList rows={4} />
        ) : query.isError ? (
          <ErrorState
            message={toSafeErrorMessage(query.error, "Could not load forum questions.")}
            onRetry={() => query.refetch()}
          />
        ) : questions.length === 0 ? (
          <EmptyState
            title="No questions here yet"
            description="Start a supportive conversation anonymously or pick another category."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate("/patient/forum/new")}>
                Ask the first question
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {questions.map((q) => (
              <ForumQuestionCard key={q.id} question={q} />
            ))}
            <Pagination
              page={page}
              pageSize={pageSize}
              total={query.data?.total}
              itemCount={questions.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </PublicShell>
  );
}

