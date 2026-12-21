import type { ReactNode } from "react";
import { Calendar, Clock, Video } from "lucide-react";
import type { AppointmentResponse } from "../../api/types";
import { humanizeEnum } from "../../lib/enums";
import { formatPkt } from "../../lib/pkt";
import { isValidHttpsUrl } from "../../lib/sanitize";
import { Badge, type BadgeTone } from "../ui/Badge";
import { Card } from "../ui/Card";

const STATUS_TONE: Record<string, BadgeTone> = {
  pending: "amber",
  approved: "sage",
  completed: "slate",
  cancelled: "neutral",
};

interface AppointmentCardProps {
  appointment: AppointmentResponse;
  label: string;
  actions?: ReactNode;
}

/**
 * Displays an appointment. Strictly hides `meeting_link` unless the appointment
 * is BOTH `approved` AND `online` AND holds a valid `https://` URL.
 */
export function AppointmentCard({ appointment, label, actions }: AppointmentCardProps) {
  const showMeetingLink =
    appointment.status === "approved" &&
    appointment.appointment_type === "online" &&
    Boolean(appointment.meeting_link) &&
    isValidHttpsUrl(appointment.meeting_link ?? "");

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ink">{label}</h3>
          <p className="text-xs font-mono text-ink-3 mt-0.5">
            Ref {appointment.id.slice(0, 8)}
          </p>
        </div>
        <Badge tone={STATUS_TONE[appointment.status] ?? "neutral"}>
          {humanizeEnum(appointment.status)}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-2 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-ink-3 shrink-0" aria-hidden="true" />
          {formatPkt(appointment.scheduled_at)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-ink-3 shrink-0" aria-hidden="true" />
          {appointment.duration_minutes} min
        </span>
        <Badge tone="neutral">{humanizeEnum(appointment.appointment_type)}</Badge>
      </div>

      {appointment.reason ? <p className="text-sm text-ink-2">{appointment.reason}</p> : null}

      {showMeetingLink ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-sage-line bg-sage-soft px-3.5 py-2.5 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-sage">
            <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
            Online session link ready
          </span>
          <a
            href={appointment.meeting_link!}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-sage underline"
          >
            Join video session
          </a>
        </div>
      ) : appointment.status === "pending" && appointment.appointment_type === "online" ? (
        <p className="text-xs text-ink-3">
          Video meeting link will appear after the specialist approves your request.
        </p>
      ) : null}

      {actions ? (
        <div className="pt-2 border-t border-line flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </Card>
  );
}

