import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminsApi, specialistsApi } from "../../api/endpoints";
import type { ApprovalStatus, SpecialistDetailResponse } from "../../api/types";
import { AdminShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { APPROVAL_STATUSES, humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { isValidHttpsUrl, toSafeErrorMessage } from "../../lib/sanitize";

export function SpecialistQueuePage() {
  useSafeTitle("specialistQueue");
  const queryClient = useQueryClient();
  const [lookupId, setLookupId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    spec: SpecialistDetailResponse;
    status: ApprovalStatus;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const specQuery = useQuery({
    queryKey: ["admin", "specialist", targetId],
    queryFn: () => specialistsApi.getById(targetId),
    enabled: Boolean(targetId),
  });

  const approvedListQuery = useQuery({
    queryKey: ["public", "specialists", "admin-ref"],
    queryFn: () => specialistsApi.listPublic({ skip: 0, limit: 50 }),
  });

  const approvalMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApprovalStatus }) =>
      adminsApi.setSpecialistApproval(id, status),
    onSuccess: (res) => {
      setPendingAction(null);
      setError(null);
      setFeedback(
        `Status updated to ${res.approval_status}. Publicly available: ${res.is_publicly_available ? "yes" : "no"}.`,
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "specialist", res.id] });
      queryClient.invalidateQueries({ queryKey: ["public", "specialists"] });
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  const spec = specQuery.data;

  return (
    <AdminShell title="Specialist queue">
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Specialist approval queue</h1>

        <Card tone="amber" className="text-sm text-ink">
          Backend gap <span className="font-mono">G-01</span>: A dedicated admin list endpoint for
          pending/rejected specialists is not yet implemented on the backend. Enter a specialist
          UUID below to inspect credentials and update approval status today.
        </Card>

        <Card tone="sunk">
          <form
            className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              setTargetId(lookupId.trim());
              setFeedback(null);
              setError(null);
            }}
          >
            <div className="flex-1">
              <Input
                label="Specialist UUID"
                placeholder="Paste specialist ID..."
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
              />
            </div>
            <Button type="submit" variant="primary" disabled={!lookupId.trim()}>
              Inspect profile
            </Button>
          </form>
        </Card>

        {feedback ? (
          <p role="status" className="rounded-[10px] border border-sage-line bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
            {feedback}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
            {error}
          </p>
        ) : null}

        {targetId ? (
          specQuery.isLoading ? (
            <SkeletonList rows={1} />
          ) : specQuery.isError || !spec ? (
            <ErrorState message={toSafeErrorMessage(specQuery.error)} />
          ) : (
            <Card padding="lg" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold text-ink">
                    Dr. {spec.first_name} {spec.last_name}
                  </h2>
                  <p className="text-sm text-ink-2">
                    {humanizeEnum(spec.specialist_type)} · {spec.email}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={spec.approval_status === "approved" ? "sage" : "amber"}>
                    {spec.approval_status}
                  </Badge>
                  <Badge tone={spec.is_verified ? "sage" : "amber"}>
                    {spec.is_verified ? "Email verified" : "Unverified"}
                  </Badge>
                </div>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-ink-3">Phone</dt>
                  <dd className="text-ink">{spec.phone ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">CNIC (admin-only)</dt>
                  <dd className="font-mono text-ink">{spec.cnic_number ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Clinic / City</dt>
                  <dd className="text-ink">
                    {[spec.clinic_name, spec.city, spec.country].filter(Boolean).join(", ") || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-3">Address</dt>
                  <dd className="text-ink">{spec.address ?? "—"}</dd>
                </div>
              </dl>

              {spec.documents && spec.documents.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink-3">Credential document URLs</span>
                  <ul className="flex flex-col gap-1 text-sm">
                    {spec.documents.map((url, idx) =>
                      isValidHttpsUrl(url) ? (
                        <li key={idx}>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="text-sage underline break-all">
                            {url}
                          </a>
                        </li>
                      ) : (
                        <li key={idx} className="text-ink-3 break-all">
                          {url}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-3 border-t border-line">
                {APPROVAL_STATUSES.map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={
                      status === "approved"
                        ? "primary"
                        : status === "suspended" || status === "rejected"
                          ? "destructive"
                          : "secondary"
                    }
                    disabled={spec.approval_status === status}
                    onClick={() => setPendingAction({ spec, status })}
                  >
                    Set {humanizeEnum(status)}
                  </Button>
                ))}
              </div>
            </Card>
          )
        ) : null}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Currently approved public specialists</h2>
          {(approvedListQuery.data ?? []).length === 0 ? (
            <Card tone="sunk">
              <p className="text-sm text-ink-2">No approved specialists returned.</p>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-surface-sunk text-ink-2 border-b border-line">
                    <th className="px-4 py-3 text-start font-medium">Name</th>
                    <th className="px-4 py-3 text-start font-medium">Type</th>
                    <th className="px-4 py-3 text-start font-medium">City</th>
                    <th className="px-4 py-3 text-start font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(approvedListQuery.data ?? []).map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-medium text-ink">
                        Dr. {s.first_name} {s.last_name}
                      </td>
                      <td className="px-4 py-3 text-ink-2">{humanizeEnum(s.specialist_type)}</td>
                      <td className="px-4 py-3 text-ink-2">{s.city ?? "—"}</td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setLookupId(s.id);
                            setTargetId(s.id);
                          }}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        title="Confirm approval status change?"
        description={
          pendingAction
            ? `Change Dr. ${pendingAction.spec.first_name} ${pendingAction.spec.last_name} to "${pendingAction.status}". This change is written to the PHI audit log.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPendingAction(null)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={approvalMutation.isPending}
            onClick={() => {
              if (pendingAction) {
                approvalMutation.mutate({
                  id: pendingAction.spec.id,
                  status: pendingAction.status,
                });
              }
            }}
          >
            Confirm update
          </Button>
        </div>
      </Modal>
    </AdminShell>
  );
}

