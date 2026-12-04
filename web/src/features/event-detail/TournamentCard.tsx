import Link from "next/link";
import type { Tournament } from "@/domain/models";
import type { TournamentContent } from "@/content/events";
import { formatDayTime, formatFee } from "@/presentation/format";
import { registrationLabel, statusLabel } from "@/presentation/event-view";
import LiveTournamentStatus from "@/features/live-tournament/LiveTournamentStatus";

/** Main event card: platform data (time, fee, registrations, status) + ELT content (tag, rules, 1st prize). */
export default function TournamentCard({ eventSlug, tournament, content }: { eventSlug: string; tournament: Tournament; content?: TournamentContent }) {
  const fee = formatFee(tournament.entryFeeCents);
  const reg = registrationLabel(tournament);
  const first = content?.prizes?.find((p) => p.place === "1st")?.cash;

  return (
    <Link href={`/events/${eventSlug}/${encodeURIComponent(tournament.id)}/`} className="card card-link" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "22px 22px 18px", borderBottom: "1px solid var(--line)" }}>
        <div className="eyebrow">{formatDayTime(tournament.startsAt)}</div>
        <div style={{ fontSize: 24, lineHeight: 1.2, marginTop: 8, minHeight: 58 }}>{tournament.name}</div>
        <div className="muted" style={{ fontSize: 15, marginTop: 4 }}>{content?.tag ?? tournament.format}</div>
      </div>
      <div style={{ padding: "18px 22px 22px", display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
        <div className="stat-grid">
          <div className="stat"><strong>{fee ?? "—"}</strong><span>Entry</span></div>
          <div className="stat"><strong>{tournament.playerCap ?? "—"}</strong><span>Cap</span></div>
          <div className="stat"><strong>{first ?? "—"}</strong><span>1st place</span></div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }} className="soft">
            <span>{reg.text}</span><span>{statusLabel[tournament.status]}</span>
          </div>
          {reg.percent != null && <div className="bar"><div style={{ width: `${reg.percent}%` }} /></div>}
        </div>
        {content?.rules && <div className="muted" style={{ fontSize: 14 }}>{content.rules}</div>}
        <LiveTournamentStatus tournamentId={tournament.id} allowRetry={false} />
        <div style={{ marginTop: "auto", fontSize: 16, color: "var(--gold)" }}>Details &amp; actions →</div>
      </div>
    </Link>
  );
}
