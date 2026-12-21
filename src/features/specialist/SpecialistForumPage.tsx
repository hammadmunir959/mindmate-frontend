import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { forumApi, specialistsApi } from "../../api/endpoints";
import { useAuth } from "../../app/AuthProvider";
import { SpecialistShell } from "../../components/layout/AppShells";
import { ForumQuestionCard } from "../../components/domain/ForumQuestionCard";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function SpecialistForumPage() {
  useSafeTitle("forumQueue");
  const { session } = useAuth();
  const id = session?.userId ?? "";

  const profileQuery = useQuery({
    queryKey: ["specialist", "me", id],
    queryFn: () => specialistsApi.getById(id),
    enabled: Boolean(id),
  });

  const forumQuery = useQuery({
    queryKey: ["specialist", "forum", "queue"],
    queryFn: () => forumApi.listQuestions({ page: 1, page_size: 20 }),
  });

  const spec = profileQuery.data;
  const approved = spec
    ? Boolean(spec.is_verified && spec.approval_status === "approved" && spec.account_status === "active")
    : undefined;

  const unanswered = (forumQuery.data?.questions ?? []).filter((q) => q.answers.length === 0);

  return (
    <SpecialistShell title="Forum queue" isPubliclyAvailable={approved}>
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Community forum queue</h1>

        {approved === false ? (
          <Card tone="amber" className="flex flex-col gap-3">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Lock className="h-4 w-4 text-amber" aria-hidden="true" />
              Replies unlock after approval
            </div>
            <p className="text-sm text-ink-2">
              Only email-verified, active, admin-approved specialists may post answers in the
              community forum.
            </p>
            <Link to="/specialist" className="no-underline self-start">
              <Button size="sm" variant="secondary">
                Check approval checklist
              </Button>
            </Link>
          </Card>
        ) : null}

        {forumQuery.isLoading ? (
          <SkeletonList rows={3} />
        ) : forumQuery.isError ? (
          <ErrorState message={toSafeErrorMessage(forumQuery.error)} onRetry={() => forumQuery.refetch()} />
        ) : unanswered.length === 0 ? (
          <EmptyState
            title="All caught up"
            description="Every recent forum question currently has at least one specialist reply."
            action={
              <Link to="/forum" className="no-underline">
                <Button size="sm" variant="secondary">
                  Browse all discussions
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {unanswered.map((q) => (
              <ForumQuestionCard key={q.id} question={q} />
            ))}
          </div>
        )}
      </div>
    </SpecialistShell>
  );
}

