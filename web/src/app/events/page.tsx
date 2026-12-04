import Link from "next/link";
import { getEventsOverview } from "@/app-container";
import EventCard from "@/features/events/EventCard";
import { errorMessage, formatDateRange } from "@/presentation/format";

export const metadata = { title: "Events · Eternal Liberty" };

export default async function EventsPage() {
  const overview = await getEventsOverview();

  return (
    <div className="container" style={{ padding: "64px 24px" }}>
      <div className="script" style={{ fontSize: 38 }}>Eternal Magic, all year</div>
      <h1 style={{ fontSize: 64, fontWeight: 400, margin: 0 }}>Events</h1>

      {!overview.ok ? (
        <p className="muted" style={{ marginTop: 32 }}>{errorMessage(overview.error)}</p>
      ) : (
        <>
          <h2 style={{ fontWeight: 400, marginTop: 40 }}>Upcoming</h2>
          {overview.value.upcoming.length === 0 && <p className="muted">Our next event will be announced soon.</p>}
          <div style={{ display: "grid", gap: 16 }}>
            {overview.value.upcoming.map((e, i) => <EventCard key={e.slug} event={e} highlight={i === 0} />)}
          </div>

          {overview.value.past.length > 0 && (
            <>
              <h2 style={{ fontWeight: 400, marginTop: 48 }}>Past events</h2>
              <div style={{ display: "grid", gap: 12 }}>
                {overview.value.past.map((e) => (
                  <Link key={e.slug} href={`/events/${e.slug}/`} style={{ color: "var(--muted)" }}>
                    {e.name} · {formatDateRange(e.startDate, e.endDate)}
                  </Link>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
