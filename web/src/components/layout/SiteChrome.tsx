import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site">
      <nav className="nav">
        <Link href="/" style={{ fontSize: 22 }}>Eternal Liberty</Link>
        <div className="nav-links">
          <Link href="/events/">Events</Link>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site" id="contact">
      <div className="container" style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between" }}>
        <div>
          <div style={{ color: "var(--gold)", fontSize: 20 }}>Eternal Liberty Tournaments</div>
          <div>tyler@eternal-liberty.com · (267) 341-8655</div>
          <div>Instagram &amp; TikTok: @EternalLibertyMTG</div>
        </div>
        <div style={{ maxWidth: 480 }}>
          {/* Required by TopDeck's API terms */}
          <div>Event data provided by <a href="https://topdeck.gg">TopDeck.gg</a></div>
          <div>Not affiliated with Wizards of the Coast. Magic: The Gathering is a trademark of Wizards of the Coast LLC.</div>
        </div>
      </div>
    </footer>
  );
}
