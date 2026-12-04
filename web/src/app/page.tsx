import Link from "next/link";
import { getEventsOverview } from "@/app-container";
import EventRow from "@/features/events/EventRow";

// Home: the Eternal Liberty brand, the next event (if any), and why ELT. Everything else lives under Events.
export default async function HomePage() {
  const overview = await getEventsOverview();
  const next = overview.ok ? overview.value.upcoming[0] : undefined;

  return (
    <>
      <section className="hero-home">
        <div className="hero-home-inner">
          <div className="soft" style={{ fontSize: 20 }}>Eternal Liberty Tournaments presents</div>
          <h1>Eternal Liberty</h1>
          <div className="script" style={{ fontSize: 46, color: "var(--text)", marginTop: 18 }}>
            Eternal Magic by the Players, For the Players
          </div>
          <p className="soft" style={{ fontSize: 20, maxWidth: 680, margin: "28px auto 0" }}>
            Competitive Legacy, Vintage, Premodern and Pauper events with guaranteed prizes and same-day payouts.
          </p>
        </div>
      </section>

      <section className="container" style={{ maxWidth: 1000, padding: "72px 24px 24px" }}>
        {next ? (
          <>
            <div className="script" style={{ textAlign: "center", marginBottom: 16 }}>Our next event</div>
            <EventRow event={next} highlight />
            <p style={{ textAlign: "center", marginTop: 18, fontSize: 17 }}>
              <Link href="/events/">See all upcoming events →</Link>
            </p>
          </>
        ) : (
          <div className="card-quiet" style={{ textAlign: "center", padding: "40px 24px" }}>
            <div className="script">Stay tuned</div>
            <div style={{ fontSize: 22, marginTop: 6 }}>Our next event will be announced soon.</div>
            <div className="muted" style={{ marginTop: 8 }}>
              Follow @EternalLibertyMTG, or browse <Link href="/events/">past events and results</Link>.
            </div>
          </div>
        )}
      </section>

      <section id="about" className="container" style={{ padding: "56px 24px 32px" }}>
        <p style={{ textAlign: "center", fontSize: 30, lineHeight: 1.4, maxWidth: 860, margin: "0 auto 48px" }}>
          George Washington <strong style={{ color: "var(--gold)" }}>never</strong> told a lie,{" "}
          <strong style={{ color: "var(--gold)" }}>and neither do our payouts.</strong>
        </p>
        <div className="grid">
          {[
            ["100% guaranteed prizes", "Every main event pays out its full advertised prize support, no matter the turnout."],
            ["Same-day payouts", "Eligible winners get paid before they leave the venue."],
            ["Players first", "Schedules and payouts adapt to player feedback, like extended hours and Vintage payouts."],
          ].map(([title, text]) => (
            <div key={title} style={{ borderTop: "1px solid var(--gold)", paddingTop: 20 }}>
              <div style={{ fontSize: 22, color: "var(--gold)" }}>{title}</div>
              <div className="soft" style={{ fontSize: 16, marginTop: 8 }}>{text}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
