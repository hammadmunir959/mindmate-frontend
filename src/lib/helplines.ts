export interface HelplineItem {
  id: string;
  label: string;
  displayNumber: string;
  telHref: string;
  note: string;
  isEmergency?: boolean;
}

/**
 * Mirrored from MindMate backend settings (`CRISIS_*` in app/core/config.py).
 * Pending clinical owner verification (decision P-18).
 */
export const CRISIS_HELPLINES_VERIFIED_ON = "pending-clinical-verification";

export const PAKISTAN_HELPLINES: HelplineItem[] = [
  {
    id: "rescue-1122",
    label: "Rescue 1122 (Emergency)",
    displayNumber: "1122",
    telHref: "tel:1122",
    note: "Medical emergency response (availability varies by region)",
    isEmergency: true,
  },
  {
    id: "police-15",
    label: "Police 15 (Emergency)",
    displayNumber: "15",
    telHref: "tel:15",
    note: "Immediate danger or urgent safety assistance",
    isEmergency: true,
  },
  {
    id: "umang",
    label: "Umang Mental Health Helpline",
    displayNumber: "0311-7786264",
    telHref: "tel:+923117786264",
    note: "Mental health helpline support (Pakistan)",
  },
  {
    id: "rozan",
    label: "Rozan Counseling Helpline",
    displayNumber: "0304-111-1741",
    telHref: "tel:+923041111741",
    note: "Emotional support and counseling helpline (Pakistan)",
  },
];

