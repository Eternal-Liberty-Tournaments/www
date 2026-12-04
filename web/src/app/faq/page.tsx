import Link from "next/link";
import { faq } from "@/content/site";

export const metadata = { title: "FAQ · Eternal Liberty" };

export default function FaqPage() {
  return (
    <div className="container" style={{ padding: "64px 24px 24px" }}>
      <div className="script">Good to know</div>
      <h1 className="h-page">FAQ &amp; information</h1>
      <div className="prose">
        {faq.map((group) => (
          <section key={group.title} className="faq-group">
            <h2>{group.title}</h2>
            {group.items.map((item) => (
              <div key={item.question} className="faq-item">
                <h3>{item.question}</h3>
                {item.answer.map((a) => <p key={a.slice(0, 40)}>{a}</p>)}
                {item.link && <Link href={item.link.href}>{item.link.label} →</Link>}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
