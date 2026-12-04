import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventDetail, getEventsOverview } from "@/app-container";
import { contentForEvent, contentForTournament } from "@/content/events";
import EventSubnav, { type EventSection } from "@/features/event-detail/EventSubnav";
import TournamentCard from "@/features/event-detail/TournamentCard";
import { buildSchedule } from "@/presentation/event-view";
import { formatDateRange, formatFee } from "@/presentation/format";

// Static export: pre-render one page per event at build time.
export async function generateStaticParams() {
  const overview = await getEventsOverview();
  if (!overview.ok) return [{ slug: "unavailable" }];
  const all = [...overview.value.upcoming, ...overview.value.past];
  return all.length ? all.map((e) => ({ slug: e.slug })) : [{ slug: "unavailable" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const result = await getEventDetail((await params).slug);
  return { title: result.ok ? `${result.value.name} · Eternal Liberty` : "Event · Eternal Liberty" };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getEventDetail(slug);
  if (!result.ok) notFound();
  const event = result.value;
  const content = contentForEvent(slug);
  const main = event.tournaments.filter((t) => t.isMainEvent);
  const side = event.tournaments.filter((t) => !t.isMainEvent);
  const schedule = buildSchedule(event.tournaments, content?.scheduleNotes ?? []);

  const sections: EventSection[] = ["overview", "badges", "schedule", "main"];
  if (content?.onDemand || side.length) sections.push("ondemand");
  if (content?.guests.length) sections.push("guests");
  sections.push("venue");
  if (content?.proxyPolicy) sections.push("proxy");
  if (content?.info.length) sections.push("info");

  return (
    <>
      <EventSubnav slug={slug} eventName={event.name} active="overview" registrationUrl={event.registrationUrl} sections={sections} />

      <section id="top" className="hero-event">
        <div className="container" style={{ padding: "48px 24px 56px" }}>
          <div className="breadcrumb"><Link href="/events/">Events</Link> / {event.name}</div>
          <h1>{event.name}</h1>
          {content?.tagline && <div className="script" style={{ fontSize: 38, color: "var(--text)", marginTop: 10 }}>{content.tagline}</div>}
          <div className="meta">
            <div><div className="eyebrow">Dates</div>{formatDateRange(event.startDate, event.endDate)}</div>
            <div><div className="eyebrow">Venue</div>{event.venue}{event.city ? `, ${event.city}` : ""}</div>
            {content?.prizing && <div><div className="eyebrow">Prizing</div>{content.prizing}</div>}
            {content?.payouts && <div><div className="eyebrow">Payouts</div>{content.payouts}</div>}
          </div>
          <div className="btn-row" style={{ marginTop: 32 }}>
            <a href="#badges" className="btn">Badges &amp; registration</a>
            <a href="#schedule" className="btn-outline">See the schedule</a>
          </div>
        </div>
      </section>

      <section id="badges" className="container section">
        <div className="script">Join us</div>
        <h2 className="h-section">Badges &amp; registration</h2>
        {content?.badgesNote && <p className="soft" style={{ marginTop: -8, marginBottom: 24 }}>{content.badgesNote}</p>}
        {content?.badges && content.badges.length > 0 && (
          <div className="grid" style={{ marginBottom: 20 }}>
            {content.badges.map((b) => (
              <div key={b.name} className="card card-gold stack" style={{ gap: 10 }}>
                <div className="eyebrow">Weekend badge{b.limit ? ` · ${b.limit}` : ""}</div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                  <span style={{ fontSize: 26 }}>{b.name}</span>
                  <span style={{ fontSize: 26, color: "var(--gold)" }}>{b.price}</span>
                </div>
                <div className="soft" style={{ fontSize: 16 }}>{b.entries}</div>
                <ul className="soft" style={{ margin: 0, paddingLeft: 20, fontSize: 16 }}>
                  {b.perks.map((perk) => <li key={perk}>{perk}</li>)}
                </ul>
                {b.value && <div className="muted" style={{ fontSize: 14 }}>{b.value}</div>}
                <a href={b.url} className="btn" style={{ marginTop: "auto" }} target="_blank" rel="noopener noreferrer">Get this badge</a>
              </div>
            ))}
          </div>
        )}
        <div className="split">
          {event.registrationUrl && !content?.badges?.length && (
            <div className="card card-gold stack">
              <div className="eyebrow">Weekend badges</div>
              <div className="soft">Badge types, prices and what's included are on the event's registration page.</div>
              <a href={event.registrationUrl} className="btn" style={{ marginTop: "auto" }} target="_blank" rel="noopener noreferrer">Get badges</a>
            </div>
          )}
          <div className="card stack" style={{ gap: 0 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Single main event registration</div>
            {main.length === 0 && <div className="muted">Main events will be announced soon.</div>}
            {main.map((t) => (
              <Link key={t.id} href={`/events/${slug}/${encodeURIComponent(t.id)}/`} className="row" style={{ color: "var(--text)" }}>
                <span>{t.name}</span><span style={{ color: "var(--gold)" }}>{formatFee(t.entryFeeCents) ?? ""} →</span>
              </Link>
            ))}
          </div>
          {(content?.registrationNotes?.length || event.registrationUrl) && (
            <div className="card stack" style={{ gap: 10 }}>
              <div className="eyebrow">Good to know</div>
              {content?.registrationNotes?.map((n) => <div key={n} className="soft" style={{ fontSize: 16 }}>{n}</div>)}
              {event.registrationUrl && (
                <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 16 }}>All badges &amp; registration options →</a>
              )}
            </div>
          )}
        </div>
      </section>

      <section id="schedule" className="container section">
        <div className="script">{schedule.length > 1 ? `${schedule.length} days of Eternal` : "Plan your day"}</div>
        <h2 className="h-section">Schedule</h2>
        {schedule.length === 0 ? <p className="muted">The schedule will be posted soon.</p> : (
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            {schedule.map((day) => {
              const hours = content?.hours.find((h) => h.day.endsWith(day.title.split(", ")[1]));
              return (
                <div key={day.date} style={{ borderTop: "1px solid var(--gold)", paddingTop: 16 }}>
                  <div style={{ fontSize: 24 }}>{day.title}</div>
                  {hours && <div className="muted" style={{ fontSize: 15 }}>Doors {hours.hours}</div>}
                  <div className="stack" style={{ gap: 10, marginTop: 14 }}>
                    {day.items.map((item) => {
                      const body = <><span style={{ color: "var(--gold)", minWidth: 80 }}>{item.time}</span><span>{item.label}</span></>;
                      return item.tournamentId
                        ? <Link key={item.label} href={`/events/${slug}/${encodeURIComponent(item.tournamentId)}/`} style={{ display: "flex", gap: 14, color: "var(--text)" }}>{body}</Link>
                        : <div key={item.label} style={{ display: "flex", gap: 14 }}>{body}</div>;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section id="main" className="container section">
        <div className="script">The championships</div>
        <h2 className="h-section">Main events</h2>
        <p className="muted live-line" style={{ fontSize: 14, marginTop: -8, marginBottom: 20 }}>
          <span className="dot dot-live" />Live registration counts and status · live updates during the event
        </p>
        {main.length === 0 ? <p className="muted">Main events will be announced soon.</p> : (
          <div className="grid">
            {main.map((t) => <TournamentCard key={t.id} eventSlug={slug} tournament={t} content={contentForTournament(t.id)} />)}
          </div>
        )}
      </section>

      {sections.includes("ondemand") && (
        <section id="ondemand" className="container section">
          <div className="card">
            <div className="split" style={{ gap: 24 }}>
              <div>
                <div className="script">All weekend long</div>
                <h2 className="h-section" style={{ marginBottom: 12 }}>On-demand side events</h2>
                {content?.onDemand && <p className="soft" style={{ fontSize: 17, margin: 0 }}>{content.onDemand.summary}</p>}
                {content?.onDemand && (
                  <div style={{ display: "flex", gap: 24, marginTop: 16, fontSize: 17 }}>
                    {content.onDemand.prizes.map((p) => <span key={p}>{p}</span>)}
                  </div>
                )}
              </div>
              {content?.onDemand && (
                <div>
                  <div className="eyebrow">Pod hours</div>
                  {content.onDemand.podHours.map((h) => <div key={h.day} className="row"><span>{h.day}</span><span className="soft">{h.hours}</span></div>)}
                </div>
              )}
            </div>
            {side.length > 0 && (
              <div className="grid" style={{ marginTop: 24 }}>
                {side.map((t) => (
                  <Link key={t.id} href={`/events/${slug}/${encodeURIComponent(t.id)}/`} className="card card-link" style={{ background: "var(--bg-raised)", padding: 16 }}>
                    <div style={{ fontSize: 18 }}>{t.name}</div>
                    <div className="muted" style={{ fontSize: 14 }}>{t.registeredCount != null ? `${t.registeredCount} registered` : t.format}</div>
                  </Link>
                ))}
              </div>
            )}
            {content?.onDemand?.drafts && <div className="muted" style={{ fontSize: 15, marginTop: 16 }}>{content.onDemand.drafts}</div>}
          </div>
        </section>
      )}

      {content && content.guests.length > 0 && (
        <section id="guests" className="container section">
          <div className="script">Special guests</div>
          <h2 className="h-section">Guests &amp; featured artists</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
            {content.guests.map((g) => (
              <div key={g.name} style={{ display: "flex", gap: 14, alignItems: "center", border: "1px solid var(--line-soft)", padding: 14 }}>
                <div aria-hidden="true" style={{ flex: "none", width: 52, height: 52, borderRadius: "50%", border: "1px solid var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)", fontSize: 18 }}>
                  {g.name.replace(/".*?"/g, "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("")}
                </div>
                <div><div style={{ fontSize: 17 }}>{g.name}</div><div className="muted" style={{ fontSize: 14 }}>{g.role}</div></div>
              </div>
            ))}
          </div>
          {content.guestsNote && <p className="muted" style={{ fontSize: 15 }}>{content.guestsNote}</p>}
        </section>
      )}

      <section id="venue" className="container section">
        <div className="split">
          <div className="card">
            <div className="eyebrow">Venue</div>
            <div style={{ fontSize: 28, margin: "6px 0" }}>{event.venue}</div>
            <div className="soft" style={{ fontSize: 17 }}>{content?.venueNote ?? event.city}</div>
          </div>
          {content && content.hours.length > 0 && (
            <div className="card">
              <div className="eyebrow">Doors</div>
              <div style={{ marginTop: 8 }}>
                {content.hours.map((h) => <div key={h.day} className="row" style={{ fontSize: 17 }}><span>{h.day}</span><span className="soft">{h.hours}</span></div>)}
              </div>
            </div>
          )}
          {content?.outfitter && (
            <div className="card">
              <div className="eyebrow">Official outfitter</div>
              <div style={{ fontSize: 28, margin: "6px 0" }}>{content.outfitter.url ? <a href={content.outfitter.url}>{content.outfitter.name}</a> : content.outfitter.name}</div>
              <div className="soft" style={{ fontSize: 17 }}>{content.outfitter.text}</div>
            </div>
          )}
        </div>
      </section>

      {content?.proxyPolicy && (
        <section id="proxy" className="container section">
          <div className="script">Read before you sleeve up</div>
          <h2 className="h-section">{content.proxyPolicy.title}</h2>
          {content.proxyPolicy.subtitle && <div className="muted" style={{ marginTop: -10, marginBottom: 16, fontStyle: "italic" }}>{content.proxyPolicy.subtitle}</div>}
          <div className="prose">
            <p style={{ color: "var(--gold)", fontSize: 21 }}>{content.proxyPolicy.headline}</p>
            {content.proxyPolicy.paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
          </div>
        </section>
      )}

      {content && content.info.length > 0 && (
        <section id="info" className="container section">
          <h2 style={{ fontSize: 36, marginBottom: 20 }}>Event info</h2>
          <div className="grid">
            {content.info.map((i) => (
              <a key={i.title} href={i.href} className={i.href ? "card card-link" : "card"} style={{ background: "transparent" }}>
                <div style={{ fontSize: 22, color: "var(--gold)" }}>{i.title}{i.href ? " →" : ""}</div>
                <div className="muted" style={{ fontSize: 15, marginTop: 6 }}>{i.text}</div>
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
