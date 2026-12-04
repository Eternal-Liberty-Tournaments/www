import HelloCounter from "@/features/hello/HelloCounter";

export const metadata = { title: "Hello · Eternal Liberty" };

/** Works with no backend: proves the Next.js build, fonts, styles and a client view-model all run. */
export default function HelloPage() {
  const builtAt = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });

  return (
    <div className="container" style={{ padding: "96px 24px", textAlign: "center" }}>
      <div className="script" style={{ fontSize: 44 }}>Hello, world</div>
      <h1 style={{ fontSize: 72, fontWeight: 400, color: "var(--gold)", margin: "8px 0" }}>Eternal Liberty</h1>
      <p className="muted">This page was rendered at build time: {builtAt} (Eastern)</p>
      <HelloCounter />
    </div>
  );
}
