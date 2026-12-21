import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Shield, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { forumApi } from "../../api/endpoints";
import { useAuth } from "../../app/AuthProvider";
import { PublicShell } from "../../components/layout/AppShells";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Textarea } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { humanizeEnum } from "../../lib/enums";
import { formatPkt } from "../../lib/pkt";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function ForumDetailPage() {
  useSafeTitle("forumDetail");
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: "question" | "answer"; id: string } | null>(null);

  const query = useQuery({
    queryKey: ["public", "forum", "detail", id],
    queryFn: () => forumApi.getQuestion(id),
    enabled: Boolean(id),
  });

  const answerMutation = useMutation({
    mutationFn: () => forumApi.createAnswer(id, { content: reply.trim() }),
    onSuccess: () => {
      setReply("");
      setReplyError(null);
      queryClient.invalidateQueries({ queryKey: ["public", "forum", "detail", id] });
    },
    onError: (err) => setReplyError(toSafeErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (target: { kind: "question" | "answer"; id: string }) =>
      target.kind === "question"
        ? forumApi.deleteQuestion(target.id)
        : forumApi.deleteAnswer(target.id),
    onSuccess: (_, target) => {
      setDeleteTarget(null);
      if (target.kind === "question") {
        navigate("/forum");
      } else {
        queryClient.invalidateQueries({ queryKey: ["public", "forum", "detail", id] });
      }
    },
  });

  const question = query.data;
  const canDeleteQuestion =
    Boolean(question && session) &&
    (session?.userType === "admin" ||
      Boolean(question?.is_owner) ||
      (!question?.is_anonymous && question?.user_id === session?.userId));

  return (
    <PublicShell>
      <div className="flex flex-col gap-6 max-w-3xl mx-auto">
        <Link
          to="/forum"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage no-underline hover:underline self-start"
        >
          <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
          Back to forum
        </Link>

        {query.isLoading ? (
          <SkeletonList rows={2} />
        ) : query.isError || !question ? (
          <ErrorState
            message={toSafeErrorMessage(query.error, "This question could not be loaded.")}
            onRetry={() => query.refetch()}
          />
        ) : (
          <>
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Badge tone="neutral">{humanizeEnum(question.category)}</Badge>
                <time dateTime={question.created_at} className="text-xs text-ink-3 tabular-nums">
                  {formatPkt(question.created_at)}
                </time>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                {question.title}
              </h1>
              <p className="text-[15px] text-ink-2 whitespace-pre-wrap leading-relaxed">
                {question.content}
              </p>
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-line flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
                  {question.is_anonymous ? (
                    <>
                      <Shield className="h-4 w-4 text-sage" aria-hidden="true" />
                      <span>Anonymous</span>
                    </>
                  ) : (
                    <span>{question.author_name ?? "Member"}</span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    to="/admin/moderation"
                    className="text-xs text-ink-3 no-underline hover:text-ink hover:underline"
                  >
                    Report (V2)
                  </Link>
                  {canDeleteQuestion ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteTarget({ kind: "question", id: question.id })}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                Specialist replies ({question.answers.length})
              </h2>
              {question.answers.length === 0 ? (
                <Card tone="sunk">
                  <p className="text-sm text-ink-2">
                    No specialist replies yet. Verified specialists check the forum regularly.
                  </p>
                </Card>
              ) : (
                question.answers.map((ans) => {
                  const canDeleteAns =
                    session?.userType === "admin" || session?.userId === ans.specialist_id;
                  return (
                    <Card key={ans.id} className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-ink">
                            {ans.specialist_name ?? "Verified Specialist"}
                          </span>
                          <Badge tone="sage">
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Specialist
                          </Badge>
                        </div>
                        <time dateTime={ans.created_at} className="text-xs text-ink-3 tabular-nums">
                          {formatPkt(ans.created_at)}
                        </time>
                      </div>
                      <p className="text-[15px] text-ink-2 whitespace-pre-wrap leading-relaxed">
                        {ans.content}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                        <span className="text-xs text-ink-3">
                          Supportive guidance only — not a formal diagnosis.
                        </span>
                        {canDeleteAns ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget({ kind: "answer", id: ans.id })}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </Button>
                        ) : null}
                      </div>
                    </Card>
                  );
                })
              )}
            </section>

            {session?.userType === "specialist" ? (
              <Card tone="sage" className="flex flex-col gap-3">
                <h2 className="text-base font-semibold text-ink">Add a specialist reply</h2>
                <ScreeningDisclaimer text="Offer compassionate, educational guidance — avoid making formal diagnoses on the public forum." />
                <Textarea
                  label="Your reply"
                  placeholder="Write your reply (at least 10 characters)..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  error={replyError ?? undefined}
                />
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    isLoading={answerMutation.isPending}
                    disabled={reply.trim().length < 10}
                    onClick={() => answerMutation.mutate()}
                  >
                    Post reply
                  </Button>
                </div>
              </Card>
            ) : null}
          </>
        )}
      </div>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Remove this post?"
        description="It will be archived and hidden from the public forum (soft delete)."
        destructive
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="crisis"
            size="sm"
            isLoading={deleteMutation.isPending}
            onClick={() => {
              if (deleteTarget) deleteMutation.mutate(deleteTarget);
            }}
          >
            Confirm remove
          </Button>
        </div>
      </Modal>
    </PublicShell>
  );
}

