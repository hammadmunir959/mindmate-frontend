import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { appointmentsApi } from "../../api/endpoints";
import type { AppointmentResponse, AppointmentStatus } from "../../api/types";
import { PatientShell } from "../../components/layout/AppShells";
import { AppointmentCard } from "../../components/domain/AppointmentCard";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { APPOINTMENT_STATUSES, humanizeEnum } from "../../lib/enums";
import { cn } from "../../lib/cn";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function PatientAppointmentsPage() {
  useSafeTitle("appointments");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<AppointmentResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const pageSize = 10;

  const query = useQuery({
    queryKey: ["patient", "appointments", statusFilter ?? "all", page],
    queryFn: () =>
      appointmentsApi.listMine({ status: statusFilter, page, page_size: pageSize }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsApi.update(id, { status: "cancelled" }),
    onSuccess: () => {
      setCancelTarget(null);
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: ["patient", "appointments"] });
    },
    onError: (err) => setActionError(toSafeErrorMessage(err)),
  });

  const appointments = query.data?.appointments ?? [];

  return (
    <PatientShell title="Appointments">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-3xl font-semibold text-ink">My appointments</h1>
          <Link to="/specialists" className="no-underline">
            <Button variant="primary" size="sm">
              Book new visit
            </Button>
          </Link>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter appointments">
          <button
            type="button"
            aria-pressed={statusFilter === undefined}
            onClick={() => {
              setStatusFilter(undefined);
              setPage(1);
            }}
            className={cn(
              "min-h-10 rounded-full border px-4 text-sm font-medium cursor-pointer whitespace-nowrap",
              statusFilter === undefined
                ? "bg-sage border-sage text-on-sage"
                : "bg-surface border-line-strong text-ink-2",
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
                "min-h-10 rounded-full border px-4 text-sm font-medium cursor-pointer whitespace-nowrap",
                statusFilter === st
                  ? "bg-sage border-sage text-on-sage"
                  : "bg-surface border-line-strong text-ink-2",
              )}
            >
              {humanizeEnum(st)}
            </button>
          ))}
        </div>

        {actionError ? (
          <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
            {actionError}
          </p>
        ) : null}

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments found"
            description="Book a session with an approved specialist when you are ready."
            action={
              <Link to="/specialists" className="no-underline">
                <Button variant="primary" size="sm">
                  Browse specialists
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {appointments.map((appt) => {
              const canCancel = appt.status === "pending" || appt.status === "approved";
              return (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  label={appt.specialist_name ?? `Specialist ${appt.specialist_id.slice(0, 8)}`}
                  actions={
                    <>
                      {appt.status === "approved" ? (
                        <Link to={`/patient/appointments/${appt.id}/pay`} className="no-underline">
                          <Button variant="secondary" size="sm">
                            Payment (V3)
                          </Button>
                        </Link>
                      ) : null}
                      {canCancel ? (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setCancelTarget(appt)}
                        >
                          Cancel appointment
                        </Button>
                      ) : null}
                    </>
                  }
                />
              );
            })}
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
        open={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        title="Cancel this appointment?"
        description="The appointment remains visible in your history with status Cancelled (no records are hard deleted)."
        destructive
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCancelTarget(null)}>
            Keep visit
          </Button>
          <Button
            variant="crisis"
            size="sm"
            isLoading={cancelMutation.isPending}
            onClick={() => {
              if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
            }}
          >
            Confirm cancellation
          </Button>
        </div>
      </Modal>
    </PatientShell>
  );
}

