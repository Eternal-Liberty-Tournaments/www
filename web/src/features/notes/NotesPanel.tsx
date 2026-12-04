"use client";

import { errorMessage } from "@/presentation/format";
import { useNotesViewModel } from "./notes-view-model";

const formatPosted = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function NotesPanel({ tournamentId }: { tournamentId: string }) {
  const { state, actions } = useNotesViewModel(tournamentId);

  return (
    <section className="card" style={{ padding: 0 }}>
      <div style={{ padding: "20px 22px 8px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 style={{ fontSize: 28 }}>ELT notes</h2>
        <span className="muted" style={{ fontSize: 13 }}>From the organizers</span>
      </div>
      {(() => {
        switch (state.status) {
          case "loading":
            return <p className="muted" style={{ padding: "8px 22px 20px" }}>Loading notes…</p>;
          case "empty":
            return <p className="muted" style={{ padding: "8px 22px 20px" }}>No notes yet. Updates from the ELT team will appear here.</p>;
          case "error":
            return (
              <p className="muted" style={{ padding: "8px 22px 20px" }}>
                {errorMessage(state.error)}{" "}
                <button className="btn-outline btn-small" onClick={actions.onRetryPress}>Try again</button>
              </p>
            );
          case "content":
            return state.notes.map((n) => (
              <div key={n.id} style={{ padding: "14px 22px", borderTop: "1px solid var(--line-soft)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span className="eyebrow">{n.tag}</span>
                  <span className="muted">{formatPosted(n.postedAt)}</span>
                </div>
                <div style={{ fontSize: 16, marginTop: 4 }}>{n.text}</div>
              </div>
            ));
        }
      })()}
    </section>
  );
}
