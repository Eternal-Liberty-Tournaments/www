import Link from "next/link";
import type { Event } from "@/domain/models";
import { formatDateRange } from "@/presentation/format";

/** Server component: pure rendering from a domain Event. */
export default function EventCard({ event, highlight = false }: { event: Event; highlight?: boolean }) {
  const formats = [...new Set(event.tournaments.map((t) => t.format))].join(" · ");
  return (
    <Link href={`/events/${event.slug}/`} className="card" style={{ display: "block", color: "var(--text)", borderColor: highlight ? "var(--gold)" : undefined }}>
      <div style={{ fontSize: 28 }}>{event.name}</div>
      <div className="muted">{formatDateRange(event.startDate, event.endDate)} · {event.venue}, {event.city}</div>
      {formats && <div style={{ color: "var(--gold)", marginTop: 8, fontSize: 15 }}>{formats}</div>}
    </Link>
  );
}
