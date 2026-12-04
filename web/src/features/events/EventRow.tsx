import Link from "next/link";
import type { Event } from "@/domain/models";

const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function DateBlock({ start, end }: { start: string; end: string }) {
  const [y, m, d] = start.split("-").map(Number);
  const [, m2, d2] = end.split("-").map(Number);
  const days = start === end ? `${d}` : m === m2 ? `${d}–${d2}` : `${d}+`;
  return (
    <div className="date-block" aria-hidden="true">
      <div className="m">{months[m - 1]}</div>
      <div className="d">{days}</div>
      <div className="y">{y}</div>
    </div>
  );
}

/** Event row used on Home and Events: date block, name, venue, formats, status, CTA. Server component. */
export default function EventRow({ event, highlight = false, past = false }: { event: Event; highlight?: boolean; past?: boolean }) {
  const formats = [...new Set(event.tournaments.map((t) => t.format))];
  const isLive = event.tournaments.some((t) => t.status === "InProgress");
  return (
    <Link href={`/events/${event.slug}/`} className={`card card-link event-row ${highlight ? "card-gold" : ""}`}>
      <DateBlock start={event.startDate} end={event.endDate} />
      <div className="event-row-body">
        <div className="event-row-name">{event.name}</div>
        <div className="muted" style={{ marginTop: 4 }}>{[event.venue, event.city].filter(Boolean).join(" · ")}</div>
        {formats.length > 0 && (
          <div className="chips" style={{ marginTop: 12 }}>
            {formats.map((f) => <span key={f} className="chip">{f}</span>)}
          </div>
        )}
      </div>
      <div className="event-row-cta">
        {!past && isLive && (
          <span className="live-line" style={{ color: "var(--live)", fontSize: 15 }}><span className="dot dot-live" />Live now</span>
        )}
        <span className={past ? "btn-outline" : "btn"}>{past ? "Results" : "View event"}</span>
      </div>
    </Link>
  );
}
