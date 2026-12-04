// Presentation-only formatting (kept out of the domain). Same output as composeApp's Formatting.kt.
import type { DomainError } from "@/domain/models";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const parseDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
};

export function formatDateRange(start: string, end: string): string {
  const s = parseDate(start);
  const e = parseDate(end);
  if (start === end) return `${months[s.m - 1]} ${s.d}, ${s.y}`;
  if (s.m === e.m && s.y === e.y) return `${months[s.m - 1]} ${s.d}–${e.d}, ${e.y}`;
  return `${months[s.m - 1]} ${s.d} – ${months[e.m - 1]} ${e.d}, ${e.y}`;
}

/** "2027-02-06T10:30" (venue-local) -> "Sat 10:30 AM". Parsed manually so the viewer's time zone can't shift it. */
export function formatDayTime(localIso: string): string {
  const [date, time = "00:00"] = localIso.split("T");
  const { y, m, d } = parseDate(date);
  const weekday = days[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const [hh, mm] = time.split(":").map(Number);
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${weekday} ${hour12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
}

export const formatFee = (cents: number | null): string | null =>
  cents == null ? null : `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

export function errorMessage(error: DomainError): string {
  switch (error) {
    case "network": return "No connection. Check your internet and try again.";
    case "notFound": return "We couldn't find that event.";
    case "unauthorized": return "You don't have access to this.";
    case "unknown": return "Something went wrong. Please try again.";
  }
}
