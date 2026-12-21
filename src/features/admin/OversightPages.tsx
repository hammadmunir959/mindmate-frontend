import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { appointmentsApi, patientsApi } from "../../api/endpoints";
import type { AppointmentResponse } from "../../api/types";
import { AdminShell } from "../../components/layout/AppShells";
import { AppointmentCard } from "../../components/domain/AppointmentCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function AdminAppointmentsPage() {
  useSafeTitle("oversight");
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AppointmentResponse | null>(null);
  const pageSize = 15;

  const query = useQuery({
    queryKey: ["admin", "appointments", page],
    queryFn: () => appointmentsApi.listMine({ page, page_size: pageSize }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsApi.remove(id),
    onSuccess: () => {
      setTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
  });

  const rows = query.data?.appointments ?? [];

  return (
    <AdminShell title="Appointments">
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Appointments oversight</h1>

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No appointments found" description="Scheduled visits will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {rows.map((a) => (
              <AppointmentCard
                key={a.id}
                appointment={a}
                label={`${a.patient_name ?? `Patient ${a.patient_id.slice(0, 8)}`} / ${a.specialist_name ?? `Specialist ${a.specialist_id.slice(0, 8)}`}`}
                actions={
                  a.status !== "cancelled" && a.status !== "completed" ? (
                    <Button size="sm" variant="destructive" onClick={() => setTarget(a)}>
                      Cancel (soft delete)
                    </Button>
                  ) : null
                }
              />
            ))}
            <Pagination
              page={page}
              pageSize={pageSize}
              total={query.data?.total}
              itemCount={rows.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <Modal
        open={target !== null}
        onClose={() => setTarget(null)}
        title="Cancel and archive appointment?"
        description="Marks the appointment cancelled and soft-deleted (is_deleted = true)."
        destructive
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setTarget(null)}>
            Keep
          </Button>
          <Button
            variant="crisis"
            size="sm"
            isLoading={cancelMutation.isPending}
            onClick={() => {
              if (target) cancelMutation.mutate(target.id);
            }}
          >
            Confirm cancel
          </Button>
        </div>
      </Modal>
    </AdminShell>
  );
}

export function AdminPatientsPage() {
  useSafeTitle("oversight");
  const query = useQuery({
    queryKey: ["admin", "patients"],
    queryFn: () => patientsApi.listAllAsSuperAdmin({ skip: 0, limit: 100 }),
  });

  return (
    <AdminShell title="Patients directory">
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold text-ink">Patients directory</h1>
        <Card tone="slate" className="flex items-center gap-2.5 text-sm text-ink">
          <Shield className="h-4 w-4 text-slate shrink-0" aria-hidden="true" />
          Restricted to SuperAdmin accounts. Individual profile reads are audit logged.
        </Card>

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-surface-sunk text-ink-2 border-b border-line">
                  <th className="px-4 py-3 text-start font-medium">Name</th>
                  <th className="px-4 py-3 text-start font-medium">City</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                  <th className="px-4 py-3 text-start font-medium">Verified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(query.data ?? []).map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-ink">
                      {p.first_name} {p.last_name}
                    </td>
                    <td className="px-4 py-3 text-ink-2">{p.city ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone={p.account_status === "active" ? "sage" : "neutral"}>
                        {humanizeEnum(p.account_status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-ink-2">{p.is_verified ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

