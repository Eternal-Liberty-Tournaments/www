import { getEventsOverview } from "@/app-container";
import EventRow from "@/features/events/EventRow";
import EventsTabs from "@/features/events/EventsTabs";
import { errorMessage } from "@/presentation/format";

export const metadata = { title: "Events · Eternal Liberty" };

export default async function EventsPage() {
  const overview = await getEventsOverview();

  return (
    <div className="container" style={{ padding: "64px 24px 24px" }}>
      <div className="script">Eternal Magic, all year</div>
      <h1 className="h-page">Events</h1>
      <p className="soft" style={{ fontSize: 19, maxWidth: 640, marginTop: 12 }}>
        Every Eternal Liberty event, with dates, registration and capacity synced from TopDeck.gg.
      </p>

      {!overview.ok ? (
        <p className="muted" style={{ marginTop: 32 }}>{errorMessage(overview.error)}</p>
      ) : (
        <EventsTabs
          upcoming={
            overview.value.upcoming.length ? (
              <div className="stack">{overview.value.upcoming.map((e, i) => <EventRow key={e.slug} event={e} highlight={i === 0} />)}</div>
            ) : (
              <p className="muted">Our next event will be announced soon.</p>
            )
          }
          past={
            overview.value.past.length ? (
              <div className="stack">{overview.value.past.map((e) => <EventRow key={e.slug} event={e} past />)}</div>
            ) : (
              <p className="muted">Past events and results will appear here.</p>
            )
          }
        />
      )}
    </div>
  );
}
