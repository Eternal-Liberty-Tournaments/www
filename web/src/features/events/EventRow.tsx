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
    <Link
      href={`/events/${event.slug}/`}
      className={`card card-link ${highlight ? "card-gold" : ""}`}
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 28 }}
    >
      <DateBlock start={event.startDate} end={event.endDate} />
      <div style={{ flex: "1 1 380px" }}>
        <div style={{ fontSize: 30, lineHeight: 1.15 }}>{event.name}</div>
        <div className="muted" style={{ marginTop: 4 }}>{[event.venue, event.city].filter(Boolean).join(" · ")}</div>
        {formats.length > 0 && (
          <div className="chips" style={{ marginTop: 12 }}>
            {formats.map((f) => <span key={f} className="chip">{f}</span>)}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
        {!past && (
          <span className="live-line" style={{ color: "var(--live)", fontSize: 15 }}>
            <span className={`dot ${event.tournaments.length ? "dot-live" : "dot-idle"}`} />
            {isLive ? "Live now" : event.tournaments.length ? "Registration open" : "Details soon"}
          </span>
        )}
        <span className={past ? "btn-outline" : "btn"}>{past ? "Results" : "View event"}</span>
      </div>
    </Link>
  );
}
