import { proxyPolicy } from "@/content/site";

export const metadata = { title: "Proxy Policy · Eternal Liberty" };

export default function ProxyPolicyPage() {
  return (
    <div className="container" style={{ padding: "64px 24px 24px" }}>
      <div className="script">Read before you sleeve up</div>
      <h1 className="h-page">{proxyPolicy.title}</h1>
      {proxyPolicy.subtitle && <div className="muted" style={{ marginTop: 6, fontStyle: "italic" }}>{proxyPolicy.subtitle}</div>}
      <div className="prose" style={{ marginTop: 28 }}>
        <p style={{ color: "var(--gold)", fontSize: 21 }}>{proxyPolicy.headline}</p>
        {proxyPolicy.paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
      </div>
    </div>
  );
}
