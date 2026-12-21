import { useState } from "react";
import { PatientShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { Toggle } from "../../components/ui/Toggle";
import { useSafeTitle } from "../../lib/privacy";

export function NotificationsPage() {
  useSafeTitle("notifications");
  const [bookingEmails, setBookingEmails] = useState(true);
  const [changeEmails, setChangeEmails] = useState(true);
  const [reminders, setReminders] = useState(true);

  return (
    <PatientShell title="Notifications">
      <div className="max-w-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-3xl font-semibold text-ink">Notifications &amp; reminders</h1>
          <Badge tone="slate">V2 planned · Story 22</Badge>
        </div>

        <Card tone="slate" className="text-sm text-ink">
          Server-side notification preferences and 24h / 1h PKT reminders are planned for V2. These
          controls preview the upcoming layout locally.
        </Card>

        <Card padding="lg" className="flex flex-col gap-5">
          <Toggle
            checked={bookingEmails}
            onChange={setBookingEmails}
            label="Booking and approval emails"
            description="Updates when appointments are requested or approved."
          />
          <Toggle
            checked={changeEmails}
            onChange={setChangeEmails}
            label="Cancel and reschedule updates"
            description="Instant email whenever a visit time or status changes."
          />
          <Toggle
            checked={reminders}
            onChange={setReminders}
            label="Appointment reminders (24h and 1h before, PKT)"
            description="Sent in Pakistan Standard Time."
          />
          <div className="pt-4 border-t border-line">
            <Toggle
              checked
              disabled
              onChange={() => {}}
              label="Critical safety alerts"
              description="Required for safety and risk escalation notices (cannot be disabled)."
            />
          </div>
        </Card>
      </div>
    </PatientShell>
  );
}

