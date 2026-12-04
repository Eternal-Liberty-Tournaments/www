import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventDetail, getEventsOverview } from "@/app-container";
import { contentForEvent, contentForTournament } from "@/content/events";
import EventSubnav, { type EventSection } from "@/features/event-detail/EventSubnav";
import LiveTournamentStatus from "@/features/live-tournament/LiveTournamentStatus";
import NotesPanel from "@/features/notes/NotesPanel";
import { availableActions, registrationLabel, statusLabel, type ActionState } from "@/presentation/event-view";
import { formatDayTime, formatFee } from "@/presentation/format";

export async function generateStaticParams() {
  const overview = await getEventsOverview();
  if (!overview.ok) return [{ slug: "unavailable", tournamentId: "unavailable" }];
  const params = [...overview.value.upcoming, ...overview.value.past].flatMap((e) =>
    e.tournaments.map((t) => ({ slug: e.slug, tournamentId: t.id })),
  );
  return params.length ? params : [{ slug: "unavailable", tournamentId: "unavailable" }];
}

const stateStyle: Record<ActionState, { label: string; color: string }> = {
  available: { label: "Available", color: "var(--live)" },
  live: { label: "Live", color: "#e07b63" },
  done: { label: "Done", color: "var(--gold)" },
  notYet: { label: "Not yet", color: "var(--muted)" },
  closed: { label: "Closed", color: "var(--muted)" },
};

export default async function TournamentPage({ params }: { params: Promise<{ slug: string; tournamentId: string }> }) {
  const { slug, tournamentId } = await params;
  const result = await getEventDetail(slug);
  if (!result.ok) notFound();
  const event = result.value;
  const tournament = event.tournaments.find((t) => t.id === decodeURIComponent(tournamentId));
  if (!tournament) notFound();

  const content = contentForTournament(tournament.id);
  const eventContent = contentForEvent(slug);
  const reg = registrationLabel(tournament);
  const registerUrl = `https://topdeck.gg/event/${tournament.id}`;
  const sections: EventSection[] = ["overview", "badges", "schedule", "main", "venue"];
  if (eventContent?.guests.length) sections.push("guests");
  if (eventContent?.proxyPolicy) sections.push("proxy");

  return (
    <>
      <EventSubnav slug={slug} eventName={event.name} active="main" registrationUrl={event.registrationUrl} sections={sections} />

      <section style={{ borderBottom: "1px solid var(--line-soft)", background: "var(--bg-raised)" }}>
        <div className="container" style={{ padding: "40px 24px 44px" }}>
          <div className="breadcrumb">
            <Link href="/events/">Events</Link> / <Link href={`/events/${slug}/`}>{event.name}</Link> / {tournament.format}
          </div>
          <div className="eyebrow" style={{ marginTop: 20 }}>{content?.tag ?? tournament.format}</div>
          <h1 style={{ fontSize: "clamp(40px, 5vw, 60px)", lineHeight: 1.05, color: "var(--gold)", marginTop: 8 }}>{tournament.name}</h1>
          <div className="meta" style={{ marginTop: 22 }}>
            <span>{formatDayTime(tournament.startsAt)}</span>
            <span>{event.venue}</span>
            {tournament.playerCap != null && <span>{tournament.playerCap} player cap</span>}
          </div>
          <div className="btn-row" style={{ marginTop: 28 }}>
            <a href={registerUrl} className="btn" target="_blank" rel="noopener noreferrer">Register</a>
            <Link href={`/events/${slug}/#main`} className="btn-outline">All main events</Link>
          </div>
        </div>
      </section>

      <div className="container" style={{ padding: "40px 24px 0", display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
        <div style={{ flex: "999 1 560px", minWidth: 0 }} className="stack">
          <section className="card card-gold">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div className="eyebrow">{statusLabel[tournament.status]}</div>
              <span className="muted live-line" style={{ fontSize: 13 }}><span className="dot dot-live" />Live</span>
            </div>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginTop: 16 }}>
              <div className="stat" style={{ padding: 14, textAlign: "left" }}><strong style={{ fontSize: 28 }}>{tournament.registeredCount ?? "—"}{tournament.playerCap != null && tournament.registeredCount != null ? ` / ${tournament.playerCap}` : ""}</strong><span>Registered</span></div>
              <div className="stat" style={{ padding: 14, textAlign: "left" }}><strong style={{ fontSize: 28 }}>{formatFee(tournament.entryFeeCents) ?? "—"}</strong><span>Entry incl. fees</span></div>
              <div className="stat" style={{ padding: 14, textAlign: "left" }}><strong style={{ fontSize: 28 }}>{tournament.format}</strong><span>Format</span></div>
            </div>
            {reg.percent != null && <div className="bar" style={{ marginTop: 16 }}><div style={{ width: `${reg.percent}%` }} /></div>}
            <LiveTournamentStatus tournamentId={tournament.id} />
          </section>

          {(content?.structure || content?.rules) && (
            <section>
              <h2 style={{ fontSize: 32, marginBottom: 14 }}>Event details</h2>
              <div className="grid" style={{ gap: 0, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", borderTop: "1px solid var(--line-soft)" }}>
                {content.structure && <div className="row" style={{ display: "block" }}><div className="eyebrow" style={{ color: "var(--muted)" }}>Structure</div>{content.structure}</div>}
                {content.rules && <div className="row" style={{ display: "block" }}><div className="eyebrow" style={{ color: "var(--muted)" }}>Rules</div>{content.rules}</div>}
              </div>
            </section>
          )}

          {content?.prizes && (
            <section>
              <h2 style={{ fontSize: 32, marginBottom: 14 }}>Prize structure</h2>
              <div style={{ border: "1px solid var(--line)" }}>
                {content.prizes.map((p) => (
                  <div key={p.place} className="row" style={{ padding: "13px 18px", flexWrap: "wrap", fontSize: 17 }}>
                    <span style={{ minWidth: 110 }}>{p.place}</span>
                    <span style={{ color: "var(--gold)", minWidth: 80 }}>{p.cash}</span>
                    <span className="muted" style={{ flex: "1 1 220px", textAlign: "right" }}>{p.extra ?? ""}</span>
                  </div>
                ))}
              </div>
              <p className="muted" style={{ fontSize: 15 }}>100% guaranteed prize support · same-day payouts at the venue</p>
            </section>
          )}
        </div>

        <aside style={{ flex: "1 1 360px" }} className="stack">
          <section className="card" style={{ padding: 0 }}>
            <div style={{ padding: "20px 22px 12px" }}>
              <h2 style={{ fontSize: 28 }}>Available actions</h2>
              <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>What you can do right now, based on the event's live status</div>
            </div>
            {availableActions(tournament.status).map((a) => (
              <div key={a.label} style={{ padding: "13px 22px", borderTop: "1px solid var(--line-soft)", display: "flex", gap: 12 }}>
                <span className="dot" style={{ background: stateStyle[a.state].color, marginTop: 9 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontSize: 17 }}>{a.label}</span>
                    <span style={{ fontSize: 13, color: stateStyle[a.state].color, whiteSpace: "nowrap" }}>{stateStyle[a.state].label}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>{a.how}</div>
                </div>
              </div>
            ))}
            <div style={{ padding: "14px 22px", borderTop: "1px solid var(--line-soft)" }}>
              <a href={registerUrl} target="_blank" rel="noopener noreferrer">Registration, pairings &amp; standings →</a>
            </div>
          </section>
          <NotesPanel tournamentId={tournament.id} />
        </aside>
      </div>
    </>
  );
}
