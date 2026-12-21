import { useQuery } from "@tanstack/react-query";
import { PhoneCall, ShieldAlert } from "lucide-react";
import { authApi } from "../../api/endpoints";
import { PAKISTAN_HELPLINES, CRISIS_HELPLINES_VERIFIED_ON, type HelplineItem } from "../../lib/helplines";
import { cn } from "../../lib/cn";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

export function CrisisHelplinePanel({ compact = false }: { compact?: boolean }) {
  const query = useQuery({
    queryKey: ["public", "helplines"],
    queryFn: authApi.helplines,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });

  const cfg = query.data;
  const helplines: HelplineItem[] = cfg
    ? [
        {
          id: "emergency",
          label: "Emergency services (Pakistan)",
          displayNumber: cfg.emergency,
          telHref: "tel:1122",
          note: "Call Rescue 1122 or Police 15 in immediate danger",
          isEmergency: true,
        },
        {
          id: "umang",
          label: "Umang Mental Health Helpline",
          displayNumber: cfg.umang,
          telHref: `tel:${cfg.umang.replace(/[^+\d]/g, "")}`,
          note: "Mental health helpline support (Pakistan)",
        },
        {
          id: "rozan",
          label: "Rozan Counseling Helpline",
          displayNumber: cfg.rozan,
          telHref: `tel:${cfg.rozan.replace(/[^+\d]/g, "")}`,
          note: "Emotional support and counseling helpline (Pakistan)",
        },
      ]
    : PAKISTAN_HELPLINES;

  const verifiedOn = cfg?.verified_on ?? CRISIS_HELPLINES_VERIFIED_ON;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {helplines.map((h) => (
          <a
            key={h.id}
            href={h.telHref}
            className={cn(
              "flex flex-col gap-1.5 rounded-[14px] border border-crisis-line bg-crisis-soft p-4 text-ink no-underline hover:border-crisis transition-colors min-h-14",
              h.id === "emergency" && "sm:col-span-2",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">{h.label}</span>
              <PhoneCall className="h-4 w-4 text-crisis shrink-0" aria-hidden="true" />
            </div>
            <span
              className={cn(
                "text-crisis tabular-nums break-words",
                h.id === "emergency"
                  ? "text-base font-semibold"
                  : "font-mono text-lg font-medium",
              )}
            >
              {h.displayNumber}
            </span>
            {!compact ? <span className="text-xs text-ink-2">{h.note}</span> : null}
          </a>
        ))}
      </div>
      <p className="text-xs text-ink-2">
        Helpline verification status: <span className="font-mono">{verifiedOn}</span> (confirm
        numbers with clinical safety owner before public launch, P-18).
      </p>
    </div>
  );
}

export function RiskHoldBanner({ reason }: { reason?: string }) {
  return (
    <Card tone="crisis" padding="lg" role="alert" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <ShieldAlert className="h-5 w-5 text-crisis shrink-0" aria-hidden="true" />
          <Badge tone="crisis">Safety pause active</Badge>
        </div>
        <h2 className="font-display text-2xl font-semibold text-ink">
          We care about your safety right now
        </h2>
        <p className="text-[15px] text-ink-2 max-w-prose">
          You do not have to face this alone. MindMate is a screening assistant and cannot provide
          emergency care. Please reach out to a trusted person, emergency services, or the support
          lines below.
        </p>
        {reason ? (
          <p className="text-xs text-ink-3">Automated check paused this chat ({reason}).</p>
        ) : null}
      </div>

      <CrisisHelplinePanel />

      <p className="text-sm text-ink font-medium">
        If you are in immediate danger, please go to the nearest hospital emergency room right away.
      </p>
    </Card>
  );
}
