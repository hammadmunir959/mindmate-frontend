/**
 * Maps HTTP/network errors into calm, safe user-facing messages.
 * Never surfaces raw server exception strings, SQL errors, or stack traces.
 */
export class ApiError extends Error {
  status: number;
  safeDetail: string;

  constructor(status: number, safeDetail: string) {
    super(safeDetail);
    this.name = "ApiError";
    this.status = status;
    this.safeDetail = safeDetail;
  }
}

const KNOWN_SAFE_4XX: Record<string, string> = {
  "Incorrect email or password": "Incorrect email or password. Please try again.",
  "Account is inactive or suspended.": "This account is currently inactive or suspended.",
  "Email already exists": "An account with this email already exists.",
  "The specialist with this email already exists in the system.":
    "A specialist account with this email already exists.",
  "Account is already verified.": "This account email is already verified. You can sign in.",
  "Appointment must be scheduled in the future.": "Please choose a future date and time (PKT).",
  "Specialist is not currently accepting new patients.":
    "This specialist is not currently accepting new patients.",
  "Specialist not available for booking.": "This specialist is currently unavailable for booking.",
  "Explicit AI screening consent is required before starting a chat session.":
    "Please review and accept the AI screening consent notice before starting a chat.",
  "SuperAdmin setup has already been completed.":
    "Initial SuperAdmin setup has already been completed.",
  "Invalid or missing admin registration key.": "The registration key was not accepted.",
  "Only approved specialists can answer questions":
    "Only verified, active, admin-approved specialists can reply to forum questions.",
  "Too many requests. Please try again later.":
    "Too many requests from your connection. Please wait a minute and try again.",
};

export function toSafeErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      return KNOWN_SAFE_4XX[err.safeDetail] ?? "Your session expired. Please sign in again.";
    }
    if (err.status === 429) {
      return "Too many requests right now. Please pause for a minute and try again.";
    }
    if (err.status >= 500) {
      return "MindMate is having trouble responding right now. Please try again shortly.";
    }
    if (KNOWN_SAFE_4XX[err.safeDetail]) {
      return KNOWN_SAFE_4XX[err.safeDetail];
    }
    if (
      err.safeDetail.includes("already has an appointment during this time") ||
      err.safeDetail.includes("Cannot transition appointment")
    ) {
      return err.safeDetail;
    }
    if (err.status === 403) {
      return "You do not have permission to perform this action.";
    }
    if (err.status === 404) {
      return "The requested item could not be found.";
    }
    if (err.status === 422) {
      return "Please check the entered details and try again.";
    }
    return fallback;
  }

  if (err instanceof TypeError && /fetch|network/i.test(err.message)) {
    return "Could not connect to the server. Check your internet connection and try again.";
  }

  return fallback;
}

export function isValidHttpsUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

