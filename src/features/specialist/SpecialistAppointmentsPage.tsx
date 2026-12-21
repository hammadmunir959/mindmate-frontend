import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { appointmentsApi } from "../../api/endpoints";
import type { AppointmentResponse, AppointmentStatus, AppointmentUpdate } from "../../api/types";
import { SpecialistShell } from "../../components/layout/AppShells";
import { AppointmentCard } from "../../components/domain/AppointmentCard";
import { Button } from "../../components/ui/Button";
import { Input, Textarea } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { APPOINTMENT_STATUSES, humanizeEnum } from "../../lib/enums";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { isValidHttpsUrl, toSafeErrorMessage } from "../../lib/sanitize";

export function SpecialistAppointmentsPage() {
  useSafeTitle("appointments");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | undefined>("pending");
  const [page, setPage] = useState(1);
  const [editTarget, setEditTarget] = useState<AppointmentResponse | null>(null);
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pageSize = 10;

  const query = useQuery({
    queryKey: ["specialist", "appointments", statusFilter ?? "all", page],
    queryFn: () =>
      appointmentsApi.listMine({ status: statusFilter, page, page_size: pageSize }),
  });

  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AppointmentUpdate }) =>
      appointmentsApi.update(id, data),
    onSuccess: () => {
      setEditTarget(null);
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["specialist", "appointments"] });
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  const openEdit = (appt: AppointmentResponse) => {
    setEditTarget(appt);
    setMeetingLink(appt.meeting_link ?? "");
    setNotes("");
    setError(null);
  };

  const saveEdit = () => {
    if (!editTarget) return;
    if (meetingLink.trim() && !isValidHttpsUrl(meetingLink.trim())) {
      setError("Meeting link must be a valid https:// URL.");
      return;
    }
    mutation.mutate({
      id: editTarget.id,
      data: {
        meeting_link: meetingLink.trim() || undefined,
        notes: notes.trim() || undefined,
      },
    });
  };

  const appointments = query.data?.appointments ?? [];

  return (
    <SpecialistShell title="Appointments">
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Appointments queue</h1>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter appointments">
          <button
            type="button"
            aria-pressed={statusFilter === undefined}
            onClick={() => {
              setStatusFilter(undefined);
              setPage(1);
            }}
            className={cn(
              "min-h-10 rounded-full border px-4 text-sm font-medium cursor-pointer",
              statusFilter === undefined ? "bg-sage border-sage text-on-sage" : "bg-surface border-line-strong text-ink-2",
            )}
          >
            All
          </button>
          {APPOINTMENT_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={statusFilter === st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-medium cursor-pointer",
                statusFilter === st ? "bg-sage border-sage text-on-sage" : "bg-surface border-line-strong text-ink-2",
              )}
            >
              {humanizeEnum(st)}
            </button>
          ))}
        </div>

        {error ? (
          <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
            {error}
          </p>
        ) : null}

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments in this tab"
            description="Booking requests matching this status will appear here."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {appointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appointment={appt}
                label={appt.patient_name ?? `Patient ${appt.patient_id.slice(0, 8)}`}
                actions={
                  <>
                    {appt.assessment_session_ref ? (
                      <Link
                        to={`/specialist/reviews/${encodeURIComponent(appt.assessment_session_ref)}`}
                        className="no-underline"
                      >
                        <Button size="sm" variant="secondary">
                          Review screening
                        </Button>
                      </Link>
                    ) : null}
                    {appt.status === "pending" ? (
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={mutation.isPending}
                        onClick={() =>
                          mutation.mutate({ id: appt.id, data: { status: "approved" } })
                        }
                      >
                        Approve
                      </Button>
                    ) : null}
                    {appt.status === "approved" ? (
                      <Button
                        size="sm"
                        variant="primary"
                        isLoading={mutation.isPending}
                        onClick={() =>
                          mutation.mutate({ id: appt.id, data: { status: "completed" } })
                        }
                      >
                        Mark completed
                      </Button>
                    ) : null}
                    {appt.status === "pending" || appt.status === "approved" ? (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => openEdit(appt)}>
                          Notes / link
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={mutation.isPending}
                          onClick={() =>
                            mutation.mutate({ id: appt.id, data: { status: "cancelled" } })
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}
                    <Link to={`/specialist/patients/${appt.patient_id}`} className="no-underline">
                      <Button size="sm" variant="ghost">
                        Limited patient view
                      </Button>
                    </Link>
                  </>
                }
              />
            ))}
            <Pagination
              page={page}
              pageSize={pageSize}
              total={query.data?.total}
              itemCount={appointments.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title="Update appointment details"
        description="Meeting links must use https://."
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Meeting link"
            placeholder="https://meet.jit.si/..."
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
          />
          <Textarea
            label="Session notes"
            placeholder="Private clinical notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" isLoading={mutation.isPending} onClick={saveEdit}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </SpecialistShell>
  );
}

