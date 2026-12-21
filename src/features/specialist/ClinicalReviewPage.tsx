import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { specialistsApi } from "../../api/endpoints";
import type { CriterionStatus, LedgerEntry } from "../../api/types";
import { SpecialistShell } from "../../components/layout/AppShells";
import { ScreeningDisclaimer } from "../../components/domain/ScreeningDisclaimer";
import { Badge, type BadgeTone } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

const STATUS_TONE: Record<CriterionStatus, BadgeTone> = {
  met: "sage",
  not_met: "neutral",
  uncertain: "amber",
  not_assessed: "slate",
};

export function ClinicalReviewPage() {
  useSafeTitle("review");
  const { sessionId: routeSessionId = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [lookupId, setLookupId] = useState(routeSessionId);
  const [statusFilter, setStatusFilter] = useState<"all" | CriterionStatus>("all");
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [overrideMsg, setOverrideMsg] = useState<string | null>(null);
  const [overrideError, setOverrideError] = useState<string | null>(null);

  const queueQuery = useQuery({
    queryKey: ["specialist", "reviews", "queue"],
    queryFn: specialistsApi.listReviews,
    enabled: !routeSessionId,
  });

  const reviewQuery = useQuery({
    queryKey: ["specialist", "review", routeSessionId],
    queryFn: () => specialistsApi.getReview(routeSessionId),
    enabled: Boolean(routeSessionId),
  });

  const overrideMutation = useMutation({
    mutationFn: (payload: { criterion_id?: string; status?: CriterionStatus; release_to_patient?: boolean }) =>
      specialistsApi.overrideReview(routeSessionId, payload),
    onSuccess: (_, payload) => {
      setReleaseOpen(false);
      setOverrideError(null);
      setOverrideMsg(
        payload.release_to_patient
          ? "Review marked as released. Patient continues to see the safe summary only."
          : `Updated ${payload.criterion_id} to ${payload.status}.`,
      );
      queryClient.invalidateQueries({ queryKey: ["specialist", "review", routeSessionId] });
    },
    onError: (err) => {
      setOverrideMsg(null);
      setOverrideError(toSafeErrorMessage(err));
    },
  });

  const review = reviewQuery.data;
  const ledgerEntries: LedgerEntry[] = review
    ? Object.entries(review.evidence_ledger ?? {}).map(([cid, entry]) => ({
        ...entry,
        criterion_id: entry.criterion_id || cid,
      }))
    : [];
  const filteredLedger =
    statusFilter === "all"
      ? ledgerEntries
      : ledgerEntries.filter((e) => e.status === statusFilter);

  return (
    <SpecialistShell title="Clinical review">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">
            Clinical review &amp; evidence ledger
          </h1>
          <p className="text-sm text-ink-2">
            Inspect deterministic screening results, validated verbatim quotes, and decision trace
            records for appointment-linked patients.
          </p>
        </div>

        <Card tone="sunk">
          <form
            className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupId.trim()) {
                navigate(`/specialist/reviews/${encodeURIComponent(lookupId.trim())}`);
              }
            }}
          >
            <div className="flex-1">
              <Input
                label="Assessment session ID"
                placeholder="sess_..."
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                hint="Select a linked session below or paste its session ID."
              />
            </div>
            <Button type="submit" variant="primary" disabled={!lookupId.trim()}>
              Look up session
            </Button>
          </form>
        </Card>

        {!routeSessionId ? (
          queueQuery.isLoading ? (
            <SkeletonList rows={3} />
          ) : queueQuery.isError ? (
            <ErrorState message={toSafeErrorMessage(queueQuery.error)} onRetry={() => queueQuery.refetch()} />
          ) : (queueQuery.data?.reviews ?? []).length === 0 ? (
            <EmptyState
              title="No linked screening sessions yet"
              description="Once patients with an appointment linked to you complete a check-in, their review sessions appear here."
            />
          ) : (
            <div className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-ink">
                Linked screening sessions ({queueQuery.data?.total ?? 0})
              </h2>
              {(queueQuery.data?.reviews ?? []).map((item) => (
                <Card
                  key={item.session_id}
                  tone={item.risk_hold ? "crisis" : "default"}
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{item.patient_name}</span>
                      <Badge tone="neutral" mono>
                        {item.session_id.slice(0, 14)}
                      </Badge>
                      {item.risk_hold ? <Badge tone="crisis">Risk hold ({item.risk_tier})</Badge> : null}
                      <Badge tone={item.review_status === "released" ? "sage" : "amber"}>
                        {humanizeEnum(item.review_status)}
                      </Badge>
                    </div>
                    <span className="text-xs text-ink-3">
                      {item.is_completed ? "Completed screening" : "In progress"}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => navigate(`/specialist/reviews/${encodeURIComponent(item.session_id)}`)}
                  >
                    Open review
                  </Button>
                </Card>
              ))}
            </div>
          )
        ) : reviewQuery.isLoading ? (
          <SkeletonList rows={3} />
        ) : reviewQuery.isError || !review ? (
          <ErrorState
            message={toSafeErrorMessage(reviewQuery.error)}
            onRetry={() => reviewQuery.refetch()}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <ScreeningDisclaimer text={review.screening_summary.disclaimer} />

            {review.risk_hold ? (
              <Card tone="crisis" className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-crisis shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Active risk hold ({review.risk_tier})
                  </h2>
                  <p className="text-sm text-ink-2 mt-0.5">
                    The deterministic safety check paused this session and showed crisis helplines.
                    Prioritize clinical safety follow-up.
                  </p>
                </div>
              </Card>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral" mono>
                  {review.session_id}
                </Badge>
                <Badge tone={review.review_status === "released" ? "sage" : "amber"}>
                  {humanizeEnum(review.review_status)}
                </Badge>
                <Badge tone={review.risk_tier === "none" ? "neutral" : "crisis"}>
                  Risk: {review.risk_tier}
                </Badge>
              </div>
              <Button variant="primary" size="sm" onClick={() => setReleaseOpen(true)}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Release review
              </Button>
            </div>

            {overrideMsg ? (
              <p role="status" className="rounded-[10px] border border-sage-line bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
                {overrideMsg}
              </p>
            ) : null}
            {overrideError ? (
              <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
                {overrideError}
              </p>
            ) : null}

            {/* DM-5 Screen Results */}
            <section className="grid gap-4 sm:grid-cols-2">
              {Object.entries(review.screening_summary.screen_results).map(([module, res]) => (
                <Card key={module} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-ink">{module} (DM-5 Screen)</h2>
                    <Badge tone={res.status === "screen_positive" ? "amber" : "neutral"}>
                      {humanizeEnum(res.status)}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-ink-2">
                    Rule: {res.rule_id}
                    {res.indicative_icd10cm ? `  |  Indicative ICD-10-CM*: ${res.indicative_icd10cm}` : ""}
                  </p>
                  <p className="text-xs text-ink-3">
                    *Deterministic lookup code only (codes.json) — never LLM-generated.
                  </p>
                </Card>
              ))}
            </section>

            {/* Evidence Ledger */}
            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Evidence ledger ({ledgerEntries.length})
                </h2>
                <Select
                  aria-label="Filter criteria by status"
                  className="w-44"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "all" | CriterionStatus)}
                >
                  <option value="all">All statuses</option>
                  <option value="met">Met</option>
                  <option value="not_met">Not met</option>
                  <option value="uncertain">Uncertain</option>
                  <option value="not_assessed">Not assessed</option>
                </Select>
              </div>

              {filteredLedger.length === 0 ? (
                <Card tone="sunk">
                  <p className="text-sm text-ink-2">No ledger entries match this filter.</p>
                </Card>
              ) : (
                <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-surface-sunk text-ink-2 border-b border-line">
                        <th className="px-4 py-3 text-start font-medium">Criterion</th>
                        <th className="px-4 py-3 text-start font-medium">Status</th>
                        <th className="px-4 py-3 text-start font-medium">Strength</th>
                        <th className="px-4 py-3 text-start font-medium">Validated quotes</th>
                        <th className="px-4 py-3 text-start font-medium">Specialist override</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredLedger.map((entry) => (
                        <tr key={entry.criterion_id} className="align-top">
                          <td className="px-4 py-3 font-mono text-xs text-ink whitespace-nowrap">
                            {entry.criterion_id}
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={STATUS_TONE[entry.status] ?? "neutral"}>
                              {entry.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-ink-2">{entry.strength ?? "—"}</td>
                          <td className="px-4 py-3 text-xs text-ink-2 max-w-xs">
                            {entry.evidence && entry.evidence.length > 0 ? (
                              <ul className="flex flex-col gap-1">
                                {entry.evidence.map((q, idx) => (
                                  <li key={idx}>
                                    <span className="font-mono text-ink-3">t:{q.turn}</span>{" "}
                                    &ldquo;{q.quote}&rdquo;
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <span className="text-ink-3">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Override ${entry.criterion_id}`}
                              defaultValue={entry.status}
                              disabled={overrideMutation.isPending}
                              onChange={(e) =>
                                overrideMutation.mutate({
                                  criterion_id: entry.criterion_id,
                                  status: e.target.value as CriterionStatus,
                                })
                              }
                              className="min-h-9 rounded-[8px] border border-line-strong bg-surface px-2.5 text-xs text-ink"
                            >
                              <option value="met">met</option>
                              <option value="not_met">not_met</option>
                              <option value="uncertain">uncertain</option>
                              <option value="not_assessed">not_assessed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Decision Trace */}
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                Decision trace ({review.decision_trace.length})
              </h2>
              {review.decision_trace.length === 0 ? (
                <Card tone="sunk">
                  <p className="text-sm text-ink-2">No trace entries recorded yet.</p>
                </Card>
              ) : (
                <div className="flex flex-col gap-2">
                  {review.decision_trace.map((tr, i) => (
                    <Card key={`${tr.turn}-${tr.rule_id}-${i}`} padding="sm" className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="neutral" mono>
                            Turn {tr.turn}
                          </Badge>
                          <Badge tone="slate" mono>
                            {tr.table} v{tr.table_version}
                          </Badge>
                          <Badge tone="sage" mono>
                            {tr.rule_id}
                          </Badge>
                        </div>
                        <Badge tone={tr.llm_involved ? "amber" : "neutral"}>
                          {tr.llm_involved ? "LLM involved" : "Deterministic"}
                        </Badge>
                      </div>
                      <p className="text-sm text-ink">{tr.decision}</p>
                      <p className="font-mono text-[11px] text-ink-3 break-all">
                        Digest: {tr.inputs_digest}
                        {tr.alternatives_blocked?.length
                          ? `  |  Blocked: ${tr.alternatives_blocked.join(", ")}`
                          : ""}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <Modal
        open={releaseOpen}
        onClose={() => setReleaseOpen(false)}
        title="Release review to patient?"
        description="Updates review status to Released. Patients still see only their safe summary — raw ledger entries and indicative codes remain specialist-only."
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setReleaseOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={overrideMutation.isPending}
            onClick={() => overrideMutation.mutate({ release_to_patient: true })}
          >
            Confirm release
          </Button>
        </div>
      </Modal>
    </SpecialistShell>
  );
}

