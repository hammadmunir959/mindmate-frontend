import { Lock } from "lucide-react";
import type { PatientSpecialistView } from "../../api/types";
import { humanizeEnum } from "../../lib/enums";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

/**
 * Specialist-only limited view of a linked patient.
 * Explicitly excludes email, phone, and date of birth.
 */
export function LimitedPatientViewCard({ patient }: { patient: PatientSpecialistView }) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <h3 className="text-base font-semibold text-ink">
          {patient.first_name} {patient.last_name}
        </h3>
        <Badge tone={patient.account_status === "active" ? "sage" : "neutral"}>
          {humanizeEnum(patient.account_status)}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone="neutral">Gender: {humanizeEnum(patient.gender)}</Badge>
        {patient.city ? <Badge tone="neutral">{patient.city}</Badge> : null}
        {patient.country ? <Badge tone="neutral">{patient.country}</Badge> : null}
      </div>

      <p className="inline-flex items-center gap-1.5 text-xs text-ink-3">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Email, phone, and date of birth are hidden for patient privacy.
      </p>
    </Card>
  );
}

