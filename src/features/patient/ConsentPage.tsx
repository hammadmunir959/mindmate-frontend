import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { patientsApi } from "../../api/endpoints";
import { PatientShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Modal } from "../../components/ui/Modal";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { formatPkt } from "../../lib/pkt";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

const POLICY_VERSION = "1.0";

export function ConsentPage() {
  useSafeTitle("consent");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [checked, setChecked] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["patient", "consent"],
    queryFn: patientsApi.listConsents,
  });

  const mutation = useMutation({
    mutationFn: (granted: boolean) =>
      patientsApi.recordConsent({
        consent_type: "ai_screening",
        policy_version: POLICY_VERSION,
        granted,
      }),
    onSuccess: (_, granted) => {
      setError(null);
      setRevokeOpen(false);
      queryClient.invalidateQueries({ queryKey: ["patient", "consent"] });
      if (granted) {
        navigate("/patient/chat");
      }
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  const records = query.data ?? [];
  const latest = records[0];
  const active = Boolean(latest?.granted);

  return (
    <PatientShell title="Privacy consent">
      <div className="max-w-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">
            AI screening privacy notice
          </h1>
          <p className="text-sm text-ink-2">
            Explicit consent is required before starting a conversation with PIA.
          </p>
        </div>

        <Card padding="lg" className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge tone="neutral" mono>
              Policy v{POLICY_VERSION}
            </Badge>
            <Badge tone={active ? "sage" : "amber"}>
              {active ? "Active consent" : "Not granted"}
            </Badge>
          </div>

          <div className="flex flex-col gap-3 text-sm text-ink-2 leading-relaxed">
            <p>
              <strong className="text-ink">What PIA does:</strong> Guides you through a calm,
              structured check-in so a licensed specialist can understand what you have been facing.
            </p>
            <p>
              <strong className="text-ink">What PIA cannot do:</strong> It cannot provide a medical
              diagnosis, prescribe medicine, or handle emergencies.
            </p>
            <p>
              <strong className="text-ink">Data processing:</strong> Your messages are processed by
              MindMate&apos;s configured AI provider to generate responses. Please do not type
              passwords, CNIC numbers, or sensitive financial details into chat.
            </p>
            <p>
              <strong className="text-ink">Your control:</strong> You may revoke consent anytime.
              Revoking pauses future AI chats without deleting your past screening records.
            </p>
          </div>

          {error ? (
            <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
              {error}
            </p>
          ) : null}

          {active ? (
            <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm text-sage font-medium">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Accepted {formatPkt(latest.accepted_at)}
              </span>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm" onClick={() => navigate("/patient/chat")}>
                  Continue to check-in
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setRevokeOpen(true)}>
                  Revoke consent
                </Button>
              </div>
            </div>
          ) : (
            <div className="pt-3 border-t border-line flex flex-col gap-4">
              <label className="flex items-start gap-3 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--sage)]"
                />
                <span>
                  I understand and agree to AI screening under Policy v{POLICY_VERSION}.
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  disabled={!checked}
                  isLoading={mutation.isPending}
                  onClick={() => mutation.mutate(true)}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Agree &amp; start check-in
                </Button>
                <Button variant="secondary" onClick={() => navigate("/patient")}>
                  Not now
                </Button>
              </div>
            </div>
          )}
        </Card>

        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-ink">Consent history</h2>
          {query.isLoading ? (
            <SkeletonList rows={1} />
          ) : query.isError ? (
            <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
          ) : records.length === 0 ? (
            <Card tone="sunk">
              <p className="text-sm text-ink-2">No consent records yet.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-2">
              {records.map((r) => (
                <Card key={r.id} padding="sm" className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge tone={r.granted ? "sage" : "neutral"}>
                      {r.granted ? "Granted" : "Revoked"}
                    </Badge>
                    <span className="font-mono text-xs text-ink-3">v{r.policy_version}</span>
                  </div>
                  <time dateTime={r.accepted_at} className="text-xs text-ink-3 tabular-nums">
                    {formatPkt(r.accepted_at)}
                  </time>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={revokeOpen}
        onClose={() => setRevokeOpen(false)}
        title="Revoke AI screening consent?"
        description="You will not be able to send new messages to PIA until you agree again. Past records stay safe in your history."
        destructive
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRevokeOpen(false)}>
            Keep active
          </Button>
          <Button
            variant="crisis"
            size="sm"
            isLoading={mutation.isPending}
            onClick={() => mutation.mutate(false)}
          >
            Confirm revoke
          </Button>
        </div>
      </Modal>
    </PatientShell>
  );
}

