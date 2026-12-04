import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventDetail, getEventsOverview } from "@/app-container";
import { contentForEvent, contentForTournament } from "@/content/events";
import EventOutline, { type OutlineItem } from "@/features/event-detail/EventOutline";
import TournamentCard from "@/features/event-detail/TournamentCard";
import { buildSchedule, mainEventCards } from "@/presentation/event-view";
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
  const schedule = buildSchedule(event.tournaments, content?.scheduleNotes ?? [], content?.mainEvents ?? []);
  const registrations = mainEventCards(event.tournaments, content?.mainEvents ?? [], formatFee);
  const venue = content?.venue;
  const travel = content?.travel;

  const outline: OutlineItem[] = [
    { id: "badges", label: "Badges & Registration" },
    { id: "schedule", label: "Schedule" },
  ];
  if (main.length) outline.push({ id: "main", label: "Main Events" });
  if (content?.onDemand || side.length) outline.push({ id: "ondemand", label: "On-Demand" });
  if (content?.guests.length) outline.push({ id: "guests", label: "Guests" });
  outline.push({ id: "venue", label: "Venue" });
  if (travel) outline.push({ id: "travel", label: "Travel & Hotels" });
  if (content?.amenities) outline.push({ id: "amenities", label: "Amenities" });
  if (content?.info.length) outline.push({ id: "info", label: "Event Info" });
  const has = (id: string) => outline.some((i) => i.id === id);
  const mapBox = venue && [venue.lon - 0.006, venue.lat - 0.003, venue.lon + 0.006, venue.lat + 0.003].join(",");

  return (
    <>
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

      <div className="container event-layout">
        <EventOutline title={event.name} items={outline} registrationUrl={event.registrationUrl} />
        <div className="event-main">
          <section id="badges" className="section">
            <div className="script">Join us</div>
            <h2 className="h-section">Badges &amp; registration</h2>
            {content?.badgesNote && <p className="soft" style={{ marginTop: -8, marginBottom: 24 }}>{content.badgesNote}</p>}

            {content?.badges && content.badges.length > 0 && (
              <>
                <h3 className="subhead">Weekend badges</h3>
                <div className="grid">
                  {content.badges.map((b) => (
                    <div key={b.name} className="card card-gold stack" style={{ gap: 10 }}>
                      <div className="eyebrow">{b.limit ?? "Weekend badge"}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
                        <span style={{ fontSize: 24 }}>{b.name}</span>
                        <span style={{ fontSize: 24, color: "var(--gold)" }}>{b.price}</span>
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
              </>
            )}

            <h3 className="subhead">Main event registration</h3>
            {registrations.length === 0 ? <p className="muted">Main events will be announced soon.</p> : (
              <div className="grid">
                {registrations.map((r) => (
                  <div key={r.key} className="card stack" style={{ gap: 8 }}>
                    <div className="eyebrow">{r.when}</div>
                    <div style={{ fontSize: 22, lineHeight: 1.2 }}>{r.name}</div>
                    {r.summary && <div className="muted" style={{ fontSize: 15 }}>{r.summary}</div>}
                    <div className="soft" style={{ fontSize: 16 }}>
                      {[r.fee && `${r.fee} entry`, r.cap && `${r.registeredCount != null ? `${r.registeredCount} / ` : ""}${r.cap} players`].filter(Boolean).join(" · ")}
                    </div>
                    <div className="btn-row" style={{ marginTop: "auto", paddingTop: 6 }}>
                      <a href={r.registerUrl} className="btn btn-small" target="_blank" rel="noopener noreferrer">Register</a>
                      {r.tournamentId && <Link href={`/events/${slug}/${encodeURIComponent(r.tournamentId)}/`} className="btn-outline btn-small">Details</Link>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(content?.registrationNotes?.length || event.registrationUrl) && (
              <div className="card-quiet stack" style={{ gap: 8, marginTop: 20 }}>
                {content?.registrationNotes?.map((n) => <div key={n} className="soft" style={{ fontSize: 16 }}>{n}</div>)}
                {event.registrationUrl && (
                  <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 16 }}>All badges &amp; registration options →</a>
                )}
              </div>
            )}
          </section>

          <section id="schedule" className="section">
            <div className="script">{schedule.length > 1 ? `${schedule.length} days of Eternal` : "Plan your day"}</div>
            <h2 className="h-section">Schedule</h2>
            {schedule.length === 0 ? <p className="muted">The schedule will be posted soon.</p> : (
              <div className="schedule">
                {schedule.map((day) => {
                  const hours = content?.hours.find((h) => h.day.endsWith(day.title.split(", ")[1]));
                  return (
                    <div key={day.date} className="schedule-day">
                      <div className="schedule-day-head">
                        <div className="schedule-day-title">{day.title}</div>
                        {hours && <div className="muted" style={{ fontSize: 15 }}>Doors {hours.hours}</div>}
                      </div>
                      <div className="schedule-items">
                        {day.items.map((item) => (
                          <div key={item.label} className={`schedule-item${item.isMainEvent ? " is-main" : ""}`}>
                            <span className="schedule-time">{item.time}</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div className="schedule-label">
                                {item.tournamentId
                                  ? <Link href={`/events/${slug}/${encodeURIComponent(item.tournamentId)}/`}>{item.label}</Link>
                                  : item.label}
                              </div>
                              {item.detail && <div className="muted" style={{ fontSize: 14 }}>{item.detail}</div>}
                            </div>
                            {item.registerUrl && (
                              <a href={item.registerUrl} className="btn btn-small" target="_blank" rel="noopener noreferrer">Register</a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {main.length > 0 && (
            <section id="main" className="section">
              <div className="script">The championships</div>
              <h2 className="h-section">Main events</h2>
              <p className="muted live-line" style={{ fontSize: 14, marginTop: -8, marginBottom: 20 }}>
                <span className="dot dot-live" />Live registration counts and status · live updates during the event
              </p>
              <div className="grid">
                {main.map((t) => <TournamentCard key={t.id} eventSlug={slug} tournament={t} content={contentForTournament(t.id)} />)}
              </div>
            </section>
          )}

          {has("ondemand") && (
            <section id="ondemand" className="section">
              <div className="card">
                <div className="split" style={{ gap: 24 }}>
                  <div>
                    <div className="script">All weekend long</div>
                    <h2 className="h-section" style={{ marginBottom: 12 }}>On-demand side events</h2>
                    {content?.onDemand && <p className="soft" style={{ fontSize: 17, margin: 0 }}>{content.onDemand.summary}</p>}
                    {content?.onDemand && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 16, fontSize: 17 }}>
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
            <section id="guests" className="section">
              <div className="script">Special guests</div>
              <h2 className="h-section">Guests &amp; featured artists</h2>
              <div className="guest-list">
                {content.guests.map((g) => (
                  <div key={g.name} className="guest">
                    {g.photo
                      // eslint-disable-next-line @next/next/no-img-element -- static export
                      ? <img src={g.photo} alt={g.name} width={112} height={112} className="guest-photo" />
                      : <div aria-hidden="true" className="guest-photo guest-initials">{g.name.replace(/".*?"/g, "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("")}</div>}
                    <div>
                      <div className="guest-name">{g.name}</div>
                      <div className="eyebrow" style={{ marginTop: 2 }}>{g.role}</div>
                      {g.bio && <p className="soft" style={{ margin: "8px 0 0", fontSize: 16 }}>{g.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
              {content.guestsNote && <p className="muted" style={{ fontSize: 15 }}>{content.guestsNote}</p>}
            </section>
          )}

          <section id="venue" className="section">
            <div className="script">Where it happens</div>
            <h2 className="h-section">{venue?.name ?? event.venue}</h2>
            <div className="venue">
              <div className="stack" style={{ gap: 14 }}>
                {venue?.about.map((p) => <p key={p.slice(0, 40)} className="soft" style={{ fontSize: 17, margin: 0 }}>{p}</p>)}
                <div className="card" style={{ padding: 18 }}>
                  <div className="eyebrow">Address</div>
                  <div style={{ fontSize: 18, marginTop: 4 }}>{venue ? venue.addressLines.map((l) => <div key={l}>{l}</div>) : event.city}</div>
                  {venue && (
                    <div className="btn-row" style={{ marginTop: 12 }}>
                      <a className="btn btn-small" target="_blank" rel="noopener noreferrer"
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venue.name}, ${venue.addressLines.join(", ")}`)}`}>Get directions</a>
                      {venue.phone && <a className="btn-outline btn-small" href={`tel:${venue.phone.replace(/[^0-9+]/g, "")}`}>{venue.phone}</a>}
                    </div>
                  )}
                </div>
                {content && content.hours.length > 0 && (
                  <div className="card" style={{ padding: 18 }}>
                    <div className="eyebrow">Doors</div>
                    {content.hours.map((h) => <div key={h.day} className="row" style={{ fontSize: 17 }}><span>{h.day}</span><span className="soft">{h.hours}</span></div>)}
                  </div>
                )}
              </div>
              {venue && mapBox && (
                <div className="venue-map">
                  <iframe
                    title={`Map of ${venue.name}`}
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapBox}&layer=mapnik&marker=${venue.lat},${venue.lon}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <a className="muted" style={{ fontSize: 13 }} target="_blank" rel="noopener noreferrer"
                    href={`https://www.openstreetmap.org/?mlat=${venue.lat}&mlon=${venue.lon}#map=17/${venue.lat}/${venue.lon}`}>View larger map · © OpenStreetMap contributors</a>
                </div>
              )}
            </div>
            {content?.outfitter && (
              <div className="card" style={{ marginTop: 20 }}>
                <div className="eyebrow">Official outfitter on site</div>
                <div style={{ fontSize: 24, margin: "6px 0" }}>{content.outfitter.url ? <a href={content.outfitter.url} target="_blank" rel="noopener noreferrer">{content.outfitter.name}</a> : content.outfitter.name}</div>
                <div className="soft" style={{ fontSize: 17 }}>{content.outfitter.text}</div>
              </div>
            )}
          </section>

          {travel && (
            <section id="travel" className="section">
              <div className="script">Getting here</div>
              <h2 className="h-section">Travel &amp; hotels</h2>
              {travel.hotel && (
                <div className="card card-gold stack" style={{ gap: 10, marginBottom: 20 }}>
                  <div className="eyebrow">Official hotel partner</div>
                  <div style={{ fontSize: 24 }}>{travel.hotel.name}</div>
                  <div className="soft">{travel.hotel.address} · {travel.hotel.phone}</div>
                  <div style={{ fontSize: 18 }}><span style={{ color: "var(--gold)" }}>{travel.hotel.rate}</span> · {travel.hotel.dates}</div>
                  <div className="soft" style={{ fontSize: 16 }}>{travel.hotel.walk}. {travel.hotel.perks}</div>
                  <div className="muted" style={{ fontSize: 15 }}>Parking: {travel.hotel.parking}</div>
                  <div className="btn-row" style={{ alignItems: "center" }}>
                    <a href={travel.hotel.bookingUrl} className="btn btn-small" target="_blank" rel="noopener noreferrer">Book the group rate</a>
                    <span className="muted" style={{ fontSize: 15 }}>Group code: <strong style={{ color: "var(--text)" }}>{travel.hotel.groupCode}</strong></span>
                  </div>
                </div>
              )}
              <div className="routes">
                {travel.routes.map((r) => (
                  <div key={r.title} className="route">
                    <div className="eyebrow">{r.title}</div>
                    {r.lines.map((l) => <p key={l.slice(0, 40)} className="soft">{l}</p>)}
                  </div>
                ))}
              </div>
            </section>
          )}

          {content?.amenities && (
            <section id="amenities" className="section">
              <div className="script">Around the venue</div>
              <h2 className="h-section">Amenities</h2>
              <div className="prose" style={{ maxWidth: "none" }}>
                <h3 style={{ marginTop: 0 }}>{content.amenities.title}</h3>
                {content.amenities.intro.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
              </div>
              {content.amenities.groups.map((g) => (
                <div key={g.title} className="amenity-group">
                  <h3 className="subhead" style={{ color: "var(--gold)" }}>{g.title}</h3>
                  {g.note && <p className="muted" style={{ marginTop: -6, fontSize: 15 }}>{g.note}</p>}
                  <div className="amenity-list">
                    {g.items.map((i) => (
                      <div key={i.name} className="amenity">
                        <div><span className="amenity-name">{i.name}</span> <span className="muted" style={{ fontSize: 14 }}>· {i.where}</span></div>
                        <div className="soft" style={{ fontSize: 16 }}>{i.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <h3 className="subhead" style={{ color: "var(--gold)" }}>Local tips</h3>
              <div className="routes">
                {content.amenities.tips.map((t) => (
                  <div key={t.title} className="route">
                    <div className="eyebrow">{t.title}</div>
                    <p className="soft">{t.text}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {content && content.info.length > 0 && (
            <section id="info" className="section">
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
        </div>
      </div>
    </>
  );
}
