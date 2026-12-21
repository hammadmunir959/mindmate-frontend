import { ScrollText, ShieldCheck, Stethoscope, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../app/AuthProvider";
import { AdminShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { useSafeTitle } from "../../lib/privacy";

export function AdminDashboard() {
  useSafeTitle("adminHome");
  const { isSuperAdmin } = useAuth();

  return (
    <AdminShell title="Overview">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">Admin overview</h1>
          <p className="text-sm text-ink-2">
            Manage specialist approvals, appointments, and platform governance.
          </p>
        </div>

        <Card tone="slate" className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink">
            Aggregate count metrics await the planned V2 stats API (Story 23). Placeholder slots
            stay empty rather than displaying estimated figures.
          </p>
          <Badge tone="slate">V2 planned</Badge>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {["Pending specialists", "Total patients", "Appointments", "Risk escalations"].map((label) => (
            <Card key={label} tone="sunk" className="border-dashed border-line-strong">
              <span className="text-xs text-ink-3">{label}</span>
              <p className="font-display text-3xl font-semibold text-ink-2 mt-1">—</p>
            </Card>
          ))}
        </div>

        <section className="grid gap-3 sm:grid-cols-2">
          <Link to="/admin/specialists" className="no-underline">
            <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
              <Stethoscope className="h-5 w-5 text-sage" aria-hidden="true" />
              <span className="text-base font-semibold text-ink">Specialist approval queue</span>
              <span className="text-sm text-ink-2">
                Inspect credentials, CNIC, and documents; approve, reject, or suspend.
              </span>
            </Card>
          </Link>
          <Link to="/admin/appointments" className="no-underline">
            <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
              <Users className="h-5 w-5 text-sage" aria-hidden="true" />
              <span className="text-base font-semibold text-ink">Appointments oversight</span>
              <span className="text-sm text-ink-2">View and cancel appointments (soft delete).</span>
            </Card>
          </Link>
          {isSuperAdmin ? (
            <>
              <Link to="/admin/admins" className="no-underline">
                <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
                  <ShieldCheck className="h-5 w-5 text-sage" aria-hidden="true" />
                  <span className="text-base font-semibold text-ink">Admin accounts</span>
                  <span className="text-sm text-ink-2">SuperAdmin management of admin roles.</span>
                </Card>
              </Link>
              <Link to="/admin/audit-logs" className="no-underline">
                <Card className="h-full flex flex-col gap-2 hover:border-sage-line transition-colors">
                  <ScrollText className="h-5 w-5 text-sage" aria-hidden="true" />
                  <span className="text-base font-semibold text-ink">PHI access audit logs</span>
                  <span className="text-sm text-ink-2">
                    Immutable log of sensitive record reads and safety escalations.
                  </span>
                </Card>
              </Link>
            </>
          ) : null}
        </section>
      </div>
    </AdminShell>
  );
}

