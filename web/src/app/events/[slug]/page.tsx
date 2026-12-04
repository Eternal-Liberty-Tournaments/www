import { notFound } from "next/navigation";
import { getEventDetail, getEventsOverview } from "@/app-container";
import TournamentCard from "@/features/event-detail/TournamentCard";
import { formatDateRange } from "@/presentation/format";

// Static export: pre-render one page per event at build time.
export async function generateStaticParams() {
  const overview = await getEventsOverview();
  if (!overview.ok) return [{ slug: "unavailable" }];
  const all = [...overview.value.upcoming, ...overview.value.past];
  return all.length ? all.map((e) => ({ slug: e.slug })) : [{ slug: "unavailable" }];
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getEventDetail(slug);
  if (!result.ok) notFound();
  const event = result.value;

  return (
    <div className="container" style={{ padding: "48px 24px" }}>
      <h1 style={{ fontSize: 64, fontWeight: 400, color: "var(--gold)", margin: 0 }}>{event.name}</h1>
      <p className="muted" style={{ fontSize: 18 }}>
        {formatDateRange(event.startDate, event.endDate)} · {event.venue}, {event.city}
      </p>
      {event.registrationUrl && <a className="btn" href={event.registrationUrl}>Badges &amp; registration</a>}

      <h2 style={{ fontWeight: 400, marginTop: 48 }}>Main events</h2>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        {event.tournaments.filter((t) => t.isMainEvent).map((t) => <TournamentCard key={t.id} tournament={t} />)}
      </div>
    </div>
  );
}
