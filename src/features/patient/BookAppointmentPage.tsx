import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { appointmentsApi, patientsApi, specialistsApi } from "../../api/endpoints";
import type { ConsultationMode, SpecialistListResponse } from "../../api/types";
import { PatientShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select, Textarea } from "../../components/ui/Field";
import { CONSULTATION_MODES, humanizeEnum } from "../../lib/enums";
import { formatPkr, formatPkt, isFuturePkt, pktLocalInputToIso } from "../../lib/pkt";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function BookAppointmentPage() {
  useSafeTitle("book");
  const { specialistId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const routeSpecialist = (location.state as { specialist?: SpecialistListResponse } | null)?.specialist;

  const specialistQuery = useQuery({
    queryKey: ["public", "specialist", specialistId],
    queryFn: () => specialistsApi.getPublicCard(specialistId),
    enabled: Boolean(specialistId) && !routeSpecialist,
  });
  const specialist = routeSpecialist ?? specialistQuery.data;

  const [step, setStep] = useState<1 | 2>(1);
  const [dateTimeLocal, setDateTimeLocal] = useState("");
  const [duration, setDuration] = useState(60);
  const [mode, setMode] = useState<ConsultationMode>("online");
  const [sessionId, setSessionId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const assessmentsQuery = useQuery({
    queryKey: ["patient", "assessments", "book-list"],
    queryFn: () => patientsApi.listAssessments({ page: 1, page_size: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      appointmentsApi.create({
        specialist_id: specialistId,
        assessment_session_id: sessionId || null,
        scheduled_at: pktLocalInputToIso(dateTimeLocal),
        duration_minutes: duration,
        appointment_type: mode,
        reason: reason.trim() || null,
      }),
    onSuccess: () => {
      navigate("/patient/appointments", { replace: true });
    },
    onError: (err) => {
      setError(toSafeErrorMessage(err));
      setStep(1);
    },
  });

  const goToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!dateTimeLocal || !isFuturePkt(dateTimeLocal)) {
      setError("Please select a future date and time (PKT).");
      return;
    }
    setStep(2);
  };

  return (
    <PatientShell title="Book visit">
      <div className="max-w-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold text-ink">Book appointment</h1>
          <p className="text-sm text-ink-2">
            Step {step} of 2 — {step === 1 ? "Choose time & mode" : "Review and confirm"}
          </p>
        </div>

        <Card tone="sunk" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              {specialist
                ? `Dr. ${specialist.first_name} ${specialist.last_name}`
                : "Selected specialist"}
            </h2>
            <p className="text-sm text-ink-2">
              {specialist
                ? `${humanizeEnum(specialist.specialist_type)}${specialist.city ? `, ${specialist.city}` : ""}`
                : `Ref ${specialistId.slice(0, 8)}`}
            </p>
          </div>
          {specialist ? (
            <Badge tone="neutral">{formatPkr(specialist.consultation_fee)}</Badge>
          ) : null}
        </Card>

        {error ? (
          <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
            {error}
          </p>
        ) : null}

        {step === 1 ? (
          <Card padding="lg">
            <form onSubmit={goToConfirm} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Date and time (PKT / UTC+5)"
                  type="datetime-local"
                  required
                  value={dateTimeLocal}
                  onChange={(e) => setDateTimeLocal(e.target.value)}
                />
                <Select
                  label="Duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </Select>
                <Select
                  label="Consultation mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as ConsultationMode)}
                >
                  {CONSULTATION_MODES.map((m) => (
                    <option key={m} value={m}>
                      {humanizeEnum(m)}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Attach screening (optional)"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                >
                  <option value="">Do not attach</option>
                  {(assessmentsQuery.data ?? []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.session_id.slice(0, 12)} ({a.is_completed ? "completed" : "in progress"})
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                label="Reason for visit (optional)"
                placeholder="Brief note to help your specialist prepare..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex flex-wrap gap-2 pt-2">
                <Button type="submit" variant="primary">
                  Review booking
                </Button>
                <Link to="/specialists" className="no-underline">
                  <Button variant="secondary">Back to directory</Button>
                </Link>
              </div>
            </form>
          </Card>
        ) : (
          <Card padding="lg" className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-ink">Confirm details</h2>
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-ink-3">Date &amp; time</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {formatPkt(pktLocalInputToIso(dateTimeLocal))}
                </dd>
              </div>
              <div>
                <dt className="text-ink-3">Duration</dt>
                <dd className="font-medium text-ink">{duration} minutes</dd>
              </div>
              <div>
                <dt className="text-ink-3">Mode</dt>
                <dd className="font-medium text-ink">{humanizeEnum(mode)}</dd>
              </div>
              <div>
                <dt className="text-ink-3">Screening attached</dt>
                <dd className="font-medium text-ink">{sessionId ? "Yes" : "No"}</dd>
              </div>
            </dl>
            <p className="text-xs text-ink-3">
              Online video meeting links are generated only after the specialist approves your
              request. Consultation payment is handled outside the app in V1.
            </p>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
              <Button
                variant="primary"
                isLoading={createMutation.isPending}
                onClick={() => createMutation.mutate()}
              >
                Confirm booking request
              </Button>
              <Button
                variant="secondary"
                disabled={createMutation.isPending}
                onClick={() => setStep(1)}
              >
                Edit details
              </Button>
            </div>
          </Card>
        )}
      </div>
    </PatientShell>
  );
}

