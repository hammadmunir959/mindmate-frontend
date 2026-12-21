import { Lock, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import type { PatientSafeSummary } from "../../api/types";
import { humanizeEnum } from "../../lib/enums";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

/**
 * Strict D22-07 allow-list renderer for patients.
 * Even if an unexpected API payload ever included diagnoser_results, treatment_plan,
 * clinical_report, ICD-10 codes, or evidence_ledger, this component NEVER renders them.
 */
export function AssessmentCard({ item }: { item: PatientSafeSummary }) {
  const safeSessionRef = item.session_id.slice(0, 12);

  return (
    <Card tone={item.risk_hold ? "crisis" : "default"} className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <span className="font-mono text-xs text-ink-3">{safeSessionRef}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {item.risk_hold ? (
            <Badge tone="crisis">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Safety pause
            </Badge>
          ) : (
            <Badge tone={item.is_completed ? "sage" : "amber"}>
              {item.is_completed ? "Completed" : "In progress"}
            </Badge>
          )}
          <Badge tone="neutral">{humanizeEnum(item.review_status)}</Badge>
        </div>
      </div>

      <p className="text-sm text-ink max-w-prose">
        {item.interview_summary ??
          (item.risk_hold
            ? "This check-in paused for your safety. Support helplines remain available anytime."
            : "Your screening summary will appear once the check-in finishes.")}
      </p>

      <div className="flex items-center gap-1.5 text-xs text-ink-3">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Detailed clinical notes remain specialist-only until reviewed.</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
        {item.risk_hold ? (
          <Link to="/support" className="no-underline">
            <Button size="sm" variant="crisis">
              View helplines
            </Button>
          </Link>
        ) : !item.is_completed ? (
          <Link to={`/patient/chat/${encodeURIComponent(item.session_id)}`} className="no-underline">
            <Button size="sm" variant="primary">
              Resume check-in
            </Button>
          </Link>
        ) : null}
        <Link to="/specialists" className="no-underline">
          <Button size="sm" variant="secondary">
            Book a specialist
          </Button>
        </Link>
      </div>
    </Card>
  );
}

