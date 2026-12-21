import { AdminShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/States";
import { useSafeTitle } from "../../lib/privacy";

export function ModerationPage() {
  useSafeTitle("moderation");
  return (
    <AdminShell title="Moderation">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-3xl font-semibold text-ink">Forum moderation queue</h1>
          <Badge tone="slate">V2 planned · Story 23</Badge>
        </div>
        <Card tone="slate" className="text-sm text-ink">
          Forum reporting, hide/restore soft moderation, and audit-tracked review actions are
          scheduled for V2. Author anonymity remains preserved inside moderation views.
        </Card>
        <EmptyState
          title="No moderation endpoint connected yet"
          description="Once Story 23 ships on the backend, reported questions and answers will queue here."
        />
      </div>
    </AdminShell>
  );
}

