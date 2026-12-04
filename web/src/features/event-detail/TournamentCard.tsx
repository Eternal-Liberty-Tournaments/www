import type { Tournament } from "@/domain/models";
import { formatDayTime, formatFee } from "@/presentation/format";
import LiveTournamentStatus from "@/features/live-tournament/LiveTournamentStatus";

/** Server-rendered card with one client island (live status). */
export default function TournamentCard({ tournament }: { tournament: Tournament }) {
  const fee = formatFee(tournament.entryFeeCents);
  return (
    <div className="card">
      <div className="muted" style={{ fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase" }}>
        {formatDayTime(tournament.startsAt)}
      </div>
      <div style={{ fontSize: 24, margin: "6px 0" }}>{tournament.name}</div>
      {fee && <div>{fee} entry</div>}
      <LiveTournamentStatus tournamentId={tournament.id} />
      <a href={`https://topdeck.gg/event/${tournament.id}`} style={{ display: "inline-block", marginTop: 12 }}>
        Register on TopDeck →
      </a>
    </div>
  );
}
