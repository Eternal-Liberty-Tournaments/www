import { SocialLinks } from "@/components/layout/SiteChrome";
import { about, organization } from "@/content/site";

export const metadata = { title: "About · Eternal Liberty" };

export default function AboutPage() {
  return (
    <>
      <section className="container" style={{ padding: "64px 24px 24px" }}>
        <div className="script">About us</div>
        <h1 className="h-page" style={{ maxWidth: 900 }}>{about.heading}</h1>
        <div className="prose" style={{ marginTop: 24 }}>
          {about.intro.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
        </div>
        <div className="pillars">
          {about.pillars.map((pillar) => (
            <div key={pillar.title} style={{ borderTop: "1px solid var(--gold)", paddingTop: 20 }}>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="card card-gold split" style={{ gap: 32 }}>
          <div>
            <div className="script">Partner with us</div>
            {about.partnerPitch.map((p) => <p key={p.slice(0, 32)} className="soft" style={{ fontSize: 18 }}>{p}</p>)}
            <SocialLinks />
          </div>
          <div>
            <div className="eyebrow">{organization.name}</div>
            <p className="soft" style={{ fontSize: 17 }}>{about.partnerContact}</p>
            <div className="btn-row">
              <a href={`mailto:${organization.email}`} className="btn">Email us</a>
              <a href={organization.phoneHref} className="btn-outline">{organization.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
