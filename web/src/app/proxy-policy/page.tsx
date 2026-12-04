import { proxyPolicy } from "@/content/site";

export const metadata = { title: "Proxy Policy · Eternal Liberty" };

export default function ProxyPolicyPage() {
  return (
    <div className="container" style={{ padding: "64px 24px 24px" }}>
      <div className="script">Read before you sleeve up</div>
      <h1 className="h-page">{proxyPolicy.title}</h1>
      {proxyPolicy.subtitle && <div className="muted" style={{ marginTop: 6, fontStyle: "italic" }}>{proxyPolicy.subtitle}</div>}

      <div className="prose" style={{ marginTop: 24 }}>
        {proxyPolicy.intro.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
      </div>

      <div className="format-rules">
        {proxyPolicy.formats.map((f) => (
          <section key={f.format} id={f.format.toLowerCase()} className="card format-rule">
            <div className="eyebrow">{f.format}</div>
            <div className="format-rule-text">{f.rule}</div>
            {f.details?.map((d) => <p key={d.slice(0, 40)} className="soft">{d}</p>)}
          </section>
        ))}
      </div>

      <div className="prose">
        <h2>Guidelines for any proxy</h2>
        <p className="muted" style={{ fontSize: 16 }}>Where proxies are allowed, every proxy must follow these rules.</p>
        <ul>{proxyPolicy.guidelines.map((g) => <li key={g.slice(0, 40)}>{g}</li>)}</ul>
        <p style={{ color: "var(--gold)" }}>{proxyPolicy.finalWord}</p>
      </div>
    </div>
  );
}
