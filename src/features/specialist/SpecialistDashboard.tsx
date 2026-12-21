import { useQuery } from "@tanstack/react-query";
import { Calendar, ClipboardList, MessageSquare, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { appointmentsApi, patientsApi, specialistsApi } from "../../api/endpoints";
import { useAuth } from "../../app/AuthProvider";
import { SpecialistShell } from "../../components/layout/AppShells";
import { ApprovalGateBanner } from "../../components/domain/ApprovalGateBanner";
import { Card } from "../../components/ui/Card";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function SpecialistDashboard() {
  useSafeTitle("specialistHome");
  const { session } = useAuth();
  const id = session?.userId ?? "";

  const profileQuery = useQuery({
    queryKey: ["specialist", "me", id],
    queryFn: () => specialistsApi.getById(id),
    enabled: Boolean(id),
  });
  const pendingQuery = useQuery({
    queryKey: ["specialist", "appointments", "pending-count"],
    queryFn: () => appointmentsApi.listMine({ status: "pending", page: 1, page_size: 1 }),
  });
  const approvedQuery = useQuery({
    queryKey: ["specialist", "appointments", "approved-count"],
    queryFn: () => appointmentsApi.listMine({ status: "approved", page: 1, page_size: 1 }),
  });
  const patientsQuery = useQuery({
    queryKey: ["specialist", "patients"],
    queryFn: patientsApi.myPatients,
  });

  const spec = profileQuery.data;
  const isPubliclyAvailable = spec
    ? Boolean(
        spec.is_verified &&
          spec.approval_status === "approved" &&
          spec.account_status === "active",
      )
    : undefined;

  return (
    <SpecialistShell title="Dashboard" isPubliclyAvailable={isPubliclyAvailable}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold text-ink">
            {spec ? `Dr. ${spec.first_name} ${spec.last_name}` : "Specialist dashboard"}
          </h1>
          <p className="text-sm text-ink-2">
            Manage appointments, review linked screenings, and guide patients safely.
          </p>
        </div>

        {profileQuery.isLoading ? (
          <SkeletonList rows={1} />
        ) : profileQuery.isError ? (
          <ErrorState message={toSafeErrorMessage(profileQuery.error)} onRetry={() => profileQuery.refetch()} />
        ) : spec ? (
          <ApprovalGateBanner specialist={spec} />
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="flex flex-col gap-1">
            <span className="text-sm text-ink-2">Pending requests</span>
            <span className="font-display text-3xl font-semibold text-ink tabular-nums">
              {pendingQuery.data?.total ?? "—"}
            </span>
          </Card>
          <Card className="flex flex-col gap-1">
            <span className="text-sm text-ink-2">Upcoming approved</span>
            <span className="font-display text-3xl font-semibold text-ink tabular-nums">
              {approvedQuery.data?.total ?? "—"}
            </span>
          </Card>
          <Card className="flex flex-col gap-1">
            <span className="text-sm text-ink-2">Linked patients</span>
            <span className="font-display text-3xl font-semibold text-ink tabular-nums">
              {patientsQuery.data?.length ?? "—"}
            </span>
          </Card>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: "/specialist/appointments", label: "Appointments", desc: "Approve, reschedule, complete", icon: Calendar },
            { to: "/specialist/patients", label: "My patients", desc: "Limited privacy view", icon: Users },
            { to: "/specialist/reviews", label: "Clinical reviews", desc: "Evidence ledger & trace", icon: ClipboardList },
            { to: "/specialist/forum", label: "Forum queue", desc: isPubliclyAvailable === false ? "Locked until approved" : "Answer community Qs", icon: MessageSquare },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.to} to={tile.to} className="no-underline">
                <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
                  <Icon className="h-5 w-5 text-sage" aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">{tile.label}</span>
                  <span className="text-xs text-ink-3">{tile.desc}</span>
                </Card>
              </Link>
            );
          })}
        </section>
      </div>
    </SpecialistShell>
  );
}

