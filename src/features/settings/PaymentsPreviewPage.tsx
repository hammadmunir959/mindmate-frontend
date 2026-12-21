import { Link } from "react-router-dom";
import { PatientShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useSafeTitle } from "../../lib/privacy";

const METHODS = ["JazzCash", "EasyPaisa", "Bank Transfer", "Card", "Cash", "Insurance"];

export function PaymentsPreviewPage() {
  useSafeTitle("payments");
  return (
    <PatientShell title="Payments">
      <div className="max-w-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-3xl font-semibold text-ink">Consultation payments</h1>
          <Badge tone="slate">V3 planned · Story 24</Badge>
        </div>

        <Card tone="slate" className="text-sm text-ink">
          Online payments are planned for V3 after provider selection. In V1, consultation fees are
          settled directly with your specialist outside the app.
        </Card>

        <Card padding="lg" className="flex flex-col gap-4">
          <h2 className="text-base font-semibold text-ink">Planned payment methods (Pakistan)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {METHODS.map((m) => (
              <div
                key={m}
                className="rounded-[10px] border border-line bg-surface-sunk px-3 py-3 text-center text-sm font-medium text-ink-2"
              >
                {m}
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <Button variant="primary" disabled>
              Checkout coming in V3
            </Button>
            <Link to="/patient/appointments" className="no-underline">
              <Button variant="secondary">Back to appointments</Button>
            </Link>
          </div>
        </Card>
      </div>
    </PatientShell>
  );
}

