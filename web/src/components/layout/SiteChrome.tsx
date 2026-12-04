import Link from "next/link";
import { organization, socialLinks, wotcDisclaimer } from "@/content/site";
import AccountMenu from "@/features/account-menu/AccountMenu";
import MobileMenu from "./MobileMenu";
import SocialIcon from "./SocialIcon";

export function SiteHeader({ current }: { current?: "events" | "about" | "faq" | "proxy" }) {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main">
        <Link href="/" className="logo" aria-label="Eternal Liberty home">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized */}
          <img src="/images/elt-logo.png" alt="" width={44} height={44} />
          <span>Eternal Liberty</span>
        </Link>
        <div className="nav-right">
          <MobileMenu>
            <Link href="/events/" aria-current={current === "events" ? "page" : undefined}>Events</Link>
            <Link href="/about/" aria-current={current === "about" ? "page" : undefined}>About</Link>
            <Link href="/faq/" aria-current={current === "faq" ? "page" : undefined}>FAQ</Link>
            <Link href="/proxy-policy/" aria-current={current === "proxy" ? "page" : undefined}>Proxy Policy</Link>
          </MobileMenu>
          <AccountMenu />
        </div>
      </nav>
    </header>
  );
}

export function SocialLinks({ size }: { size?: number }) {
  return (
    <div className="social-links">
      {socialLinks.map((s) => (
        <a key={s.kind} href={s.href} aria-label={s.label} title={s.label} target={s.kind === "email" ? undefined : "_blank"} rel="noopener noreferrer">
          <SocialIcon kind={s.kind} size={size} />
        </a>
      ))}
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer" id="contact">
      <div className="container footer-top">
        <div className="footer-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/elt-logo.png" alt="" width={72} height={72} />
          <div>
            <div className="footer-title">Connect with us!</div>
            <p>Follow us for the latest Eternal Liberty announcements, updates and more.</p>
            <SocialLinks />
          </div>
        </div>
        <div className="footer-contact">
          <div className="footer-title">{organization.name}</div>
          <p>For sponsorships, vendor partnerships, or custom tournament hosting:</p>
          <div><a href={`mailto:${organization.email}`}>{organization.email}</a></div>
          <div><a href={organization.phoneHref}>{organization.phone}</a></div>
          <div>{organization.city}</div>
        </div>
      </div>
      <div className="container footer-legal">
        <div className="footer-links">
          <Link href="/legal/">Legal Notice</Link>
          <span aria-hidden="true">|</span>
          <Link href="/legal/#privacy">Privacy Policy</Link>
          <span aria-hidden="true">|</span>
          {/* Required by TopDeck's API terms; the only place the platform is credited. */}
          <span>Event data provided by <a href="https://topdeck.gg" target="_blank" rel="noopener noreferrer">TopDeck.gg</a></span>
        </div>
        <p>© {year} {organization.legalName}. All rights reserved.</p>
        <p>{wotcDisclaimer}</p>
      </div>
    </footer>
  );
}
