import { legalNotice, privacyPolicy, type LegalDocument } from "@/content/site";

export const metadata = { title: "Legal Notice & Privacy Policy · Eternal Liberty" };

function LegalDoc({ doc, id }: { doc: LegalDocument; id: string }) {
  return (
    <section id={id} className="prose">
      <h2>{doc.title}</h2>
      <div className="subtitle">{doc.subtitle}</div>
      {doc.sections.map((s) => (
        <div key={s.title}>
          <h3>{s.title}</h3>
          {s.paragraphs?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
          {s.bullets && <ul>{s.bullets.map((b) => <li key={b.slice(0, 40)}>{b}</li>)}</ul>}
          {s.contact && <div className="contact-block">{s.contact.map((line) => <div key={line}>{line}</div>)}</div>}
        </div>
      ))}
    </section>
  );
}

export default function LegalPage() {
  return (
    <div className="container" style={{ padding: "64px 24px 24px" }}>
      <h1 className="h-page">Legal Notice &amp; Privacy Policy</h1>
      <LegalDoc doc={legalNotice} id="legal" />
      <LegalDoc doc={privacyPolicy} id="privacy" />
    </div>
  );
}
