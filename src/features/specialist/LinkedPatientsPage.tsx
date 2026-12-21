import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Lock } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { patientsApi } from "../../api/endpoints";
import { SpecialistShell } from "../../components/layout/AppShells";
import { LimitedPatientViewCard } from "../../components/domain/LimitedPatientView";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function LinkedPatientsListPage() {
  useSafeTitle("patients");
  const query = useQuery({
    queryKey: ["specialist", "patients"],
    queryFn: patientsApi.myPatients,
  });

  const patients = query.data ?? [];

  return (
    <SpecialistShell title="My patients">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">Linked patients</h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-ink-2">
            <Lock className="h-4 w-4 text-sage shrink-0" aria-hidden="true" />
            Limited view only: email, phone, and date of birth are never shared.
          </p>
        </div>

        {query.isLoading ? (
          <SkeletonList rows={3} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : patients.length === 0 ? (
          <EmptyState
            title="No linked patients yet"
            description="Patients appear here once they book an appointment with you."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {patients.map((p) => (
              <div key={p.id} className="flex flex-col gap-2">
                <LimitedPatientViewCard patient={p} />
                <div className="flex gap-2">
                  <Link to={`/specialist/patients/${p.id}`} className="no-underline">
                    <Button size="sm" variant="secondary">
                      Open limited profile
                    </Button>
                  </Link>
                  <Link to="/specialist/reviews" className="no-underline">
                    <Button size="sm" variant="ghost">
                      Review screening
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SpecialistShell>
  );
}

export function LinkedPatientDetailPage() {
  useSafeTitle("patients");
  const { id = "" } = useParams();

  const query = useQuery({
    queryKey: ["specialist", "patient", id],
    queryFn: () => patientsApi.getByIdAsSpecialist(id),
    enabled: Boolean(id),
  });

  return (
    <SpecialistShell title="Patient view">
      <div className="max-w-2xl flex flex-col gap-5">
        <Link
          to="/specialist/patients"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage no-underline hover:underline self-start"
        >
          <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
          Back to my patients
        </Link>

        {query.isLoading ? (
          <SkeletonList rows={1} />
        ) : query.isError || !query.data ? (
          <ErrorState message={toSafeErrorMessage(query.error)} />
        ) : (
          <>
            <LimitedPatientViewCard patient={query.data} />
            <Card tone="sunk" className="flex flex-col gap-2">
              <p className="text-sm text-ink-2">
                This access is recorded in the PHI access audit log. Use the session reference from
                a linked appointment to open the clinical review ledger.
              </p>
              <Link to="/specialist/reviews" className="no-underline self-start">
                <Button size="sm" variant="primary">
                  Open clinical review lookup
                </Button>
              </Link>
            </Card>
          </>
        )}
      </div>
    </SpecialistShell>
  );
}

