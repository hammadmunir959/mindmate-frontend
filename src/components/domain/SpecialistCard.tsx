import { BadgeCheck, MapPin } from "lucide-react";
import type { SpecialistListResponse } from "../../api/types";
import { humanizeEnum } from "../../lib/enums";
import { formatPkr } from "../../lib/pkt";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

interface SpecialistCardProps {
  /** Strictly SpecialistListResponse — never accepts or renders email, phone, CNIC, or address. */
  specialist: SpecialistListResponse;
  onViewDetails?: (specialist: SpecialistListResponse) => void;
  onBook?: (specialist: SpecialistListResponse) => void;
}

export function SpecialistCard({ specialist, onViewDetails, onBook }: SpecialistCardProps) {
  const accepting = specialist.availability_status === "accepting_new_patients";
  const fullName = `Dr. ${specialist.first_name} ${specialist.last_name}`;

  return (
    <Card className="flex flex-col gap-3 h-full">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ink truncate">{fullName}</h3>
          <p className="text-sm text-ink-2">
            {humanizeEnum(specialist.specialist_type)}
            {specialist.years_experience ? `, ${specialist.years_experience} yrs exp` : ""}
          </p>
        </div>
        {specialist.is_verified ? (
          <Badge tone="sage">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2">
        {specialist.city || specialist.country ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-ink-3 shrink-0" aria-hidden="true" />
            {[specialist.city, specialist.country].filter(Boolean).join(", ")}
          </span>
        ) : null}
        {specialist.clinic_name ? <span className="truncate">{specialist.clinic_name}</span> : null}
      </div>

      <p className="text-sm font-semibold text-ink tabular-nums">
        {formatPkr(specialist.consultation_fee)}
      </p>

      {specialist.specialties_in_mental_health && specialist.specialties_in_mental_health.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {specialist.specialties_in_mental_health.slice(0, 3).map((tag) => (
            <Badge key={tag} tone="neutral">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="pt-1">
        <Badge tone={accepting ? "sage" : "amber"}>
          {humanizeEnum(specialist.availability_status)}
        </Badge>
      </div>

      {onViewDetails || onBook ? (
        <div className="mt-auto pt-3 flex flex-wrap items-center gap-2 border-t border-line">
          {onViewDetails ? (
            <Button size="sm" variant="secondary" onClick={() => onViewDetails(specialist)}>
              View profile
            </Button>
          ) : null}
          {onBook ? (
            <Button
              size="sm"
              variant="primary"
              disabled={!accepting}
              onClick={() => onBook(specialist)}
            >
              {accepting ? "Book visit" : "Unavailable"}
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

