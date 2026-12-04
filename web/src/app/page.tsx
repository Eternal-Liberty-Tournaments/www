import Link from "next/link";
import { getEventsOverview } from "@/app-container";
import EventRow from "@/features/events/EventRow";

// Home: a compact brand banner, the upcoming events (visible without scrolling), and why ELT.
export default async function HomePage() {
  const overview = await getEventsOverview();
  // The next few events, so at least two are visible without scrolling.
  const upcoming = overview.ok ? overview.value.upcoming.slice(0, 3) : [];

  return (
    <>
      <section className="hero-home">
        <div className="hero-home-inner">
          <h1>Eternal Liberty</h1>
          <div className="script" style={{ fontSize: "clamp(26px, 3.4vw, 36px)", color: "var(--text)", marginTop: 10 }}>
            Eternal Magic by the Players, For the Players
          </div>
          <p className="soft" style={{ fontSize: 18, maxWidth: 640, margin: "14px auto 0" }}>
            Competitive Legacy, Vintage, Premodern and Pauper events with guaranteed prizes and same-day payouts.
          </p>
        </div>
      </section>

      <section className="container" style={{ maxWidth: 1000, paddingTop: 24, paddingBottom: 24 }}>
        {upcoming.length > 0 ? (
          <>
            <div className="script" style={{ textAlign: "center", marginBottom: 12 }}>Upcoming events</div>
            <div className="stack" style={{ gap: 14 }}>
              {upcoming.map((e, i) => <EventRow key={e.slug} event={e} highlight={i === 0} />)}
            </div>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 17 }}>
              <Link href="/events/">All events →</Link>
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

      <section id="why" className="container" style={{ paddingTop: 56, paddingBottom: 32 }}>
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
