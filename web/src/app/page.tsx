import { getEventsOverview } from "@/app-container";
import EventCard from "@/features/events/EventCard";

// Routes stay thin: call a use case, hand the result to feature components.
export default async function HomePage() {
  const overview = await getEventsOverview();
  const next = overview.ok ? overview.value.upcoming[0] : undefined;

  return (
    <>
      {/* TODO: add the Independence Hall photo to public/ and use it as this section's background */}
      <section style={{ textAlign: "center", padding: "120px 24px 100px", borderBottom: "1px solid #2c2a26" }}>
        <div className="muted" style={{ fontSize: 20 }}>Eternal Liberty Tournaments presents</div>
        <h1 style={{ fontSize: "clamp(56px, 9vw, 104px)", fontWeight: 400, color: "var(--gold)", margin: "12px 0 0" }}>Eternal Liberty</h1>
        <div className="script" style={{ fontSize: 44, color: "var(--text)" }}>Eternal Magic by the Players, For the Players</div>
      </section>

      <section className="container" style={{ maxWidth: 1000, padding: "72px 24px 24px" }}>
        {next ? (
          <>
            <div className="script" style={{ fontSize: 36, textAlign: "center", marginBottom: 16 }}>Our next event</div>
            <EventCard event={next} highlight />
          </>
        ) : (
          <div className="card" style={{ textAlign: "center" }}>
            <div className="script" style={{ fontSize: 36 }}>Stay tuned</div>
            <div style={{ fontSize: 22 }}>Our next event will be announced soon.</div>
          </div>
        )}
      </section>

      <section id="about" className="container" style={{ padding: "56px 24px" }}>
        <p style={{ textAlign: "center", fontSize: 30 }}>
          George Washington <strong style={{ color: "var(--gold)" }}>never</strong> told a lie,{" "}
          <strong style={{ color: "var(--gold)" }}>and neither do our payouts.</strong>
        </p>
      </section>
    </>
  );
}
