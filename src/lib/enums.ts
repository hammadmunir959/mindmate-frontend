export const USER_TYPES = ["patient", "specialist", "admin"] as const;
export const GENDERS = ["male", "female", "prefer_not_to_say", "other"] as const;
export const ADMIN_ROLES = ["super_admin", "admin"] as const;
export const ACCOUNT_STATUSES = ["active", "inactive", "suspended", "archived"] as const;
export const CONSULTATION_MODES = ["online", "in_person", "hybrid"] as const;
export const LANGUAGES = ["english", "urdu", "punjabi", "sindhi", "pashto"] as const;
export const SPECIALIST_TYPES = [
  "psychiatrist",
  "psychologist",
  "counselor",
  "therapist",
  "social_worker",
] as const;
export const AVAILABILITY_STATUSES = [
  "accepting_new_patients",
  "waitlist_only",
  "not_accepting_new_patients",
  "temporarily_unavailable",
] as const;
export const APPROVAL_STATUSES = [
  "pending",
  "under_review",
  "approved",
  "rejected",
  "suspended",
] as const;
export const FORUM_CATEGORIES = [
  "anxiety",
  "depression",
  "stress",
  "relationships",
  "addiction",
  "trauma",
  "general",
  "other",
] as const;
export const APPOINTMENT_STATUSES = ["pending", "approved", "cancelled", "completed"] as const;

export function humanizeEnum(value: string | null | undefined): string {
  if (!value) return "Not specified";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const ALLOWED_APPOINTMENT_TRANSITIONS: Record<string, string[]> = {
  pending: ["approved", "cancelled"],
  approved: ["completed", "cancelled"],
  cancelled: [],
  completed: [],
};

