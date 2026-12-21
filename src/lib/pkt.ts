import { TZDate } from "@date-fns/tz";
import { format, isValid, parseISO } from "date-fns";

export const PKT_TIMEZONE = "Asia/Karachi";

export function formatPkt(iso: string | Date, pattern = "MMM d, yyyy, hh:mm a"): string {
  const date = typeof iso === "string" ? parseISO(iso) : iso;
  if (!isValid(date)) return "Invalid date";
  const pkt = new TZDate(date.getTime(), PKT_TIMEZONE);
  return `${format(pkt, pattern)} PKT`;
}

export function formatPktDate(iso: string | Date): string {
  return formatPkt(iso, "MMM d, yyyy").replace(" PKT", "");
}

export function formatPkr(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") return "Fee not listed";
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) return "Fee not listed";
  return `PKR ${num.toLocaleString("en-PK")}`;
}

/**
 * Converts a datetime-local string entered by a user in Pakistan Standard Time
 * into an explicit ISO-8601 string with +05:00 offset.
 */
export function pktLocalInputToIso(localValue: string): string {
  if (!localValue) return "";
  const normalized = localValue.length === 16 ? `${localValue}:00` : localValue;
  return `${normalized}+05:00`;
}

export function isFuturePkt(localValue: string): boolean {
  const iso = pktLocalInputToIso(localValue);
  if (!iso) return false;
  const dt = new Date(iso);
  return Number.isFinite(dt.getTime()) && dt.getTime() > Date.now();
}

