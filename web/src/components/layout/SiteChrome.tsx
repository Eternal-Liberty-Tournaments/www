import Link from "next/link";

function BellLogo() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M18 4c-6 0-9 5-9 11v8l-3 4h24l-3-4v-8c0-6-3-11-9-11z" />
      <path d="M15 31a3 3 0 0 0 6 0" />
      <path d="M18 11l-1 5 2 3-1 3" />
    </svg>
  );
}

export function SiteHeader({ current }: { current?: "events" }) {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main">
        <Link href="/" className="logo"><BellLogo /><span>Eternal Liberty</span></Link>
        <div className="nav-links">
          <Link href="/events/" aria-current={current === "events" ? "page" : undefined}>Events</Link>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container inner">
        <div style={{ flex: "1 1 280px" }}>
          <div style={{ color: "var(--gold)", fontSize: 22 }}>Eternal Liberty Tournaments</div>
          <div>tyler@eternal-liberty.com · (267) 341-8655</div>
          <div>Instagram &amp; TikTok: @EternalLibertyMTG</div>
        </div>
        <div style={{ flex: "1 1 380px" }}>
          {/* Required by TopDeck's API terms */}
          <div>Event data provided by <a href="https://topdeck.gg">TopDeck.gg</a></div>
          <div>
            Eternal Liberty Tournaments is an independent event organizer and is not affiliated with Wizards of the Coast.
            Magic: The Gathering is a trademark of Wizards of the Coast LLC.
          </div>
        </div>
      </div>
    </footer>
  );
}
