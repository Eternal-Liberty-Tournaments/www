"use client";

import { useEventOutlineViewModel } from "./event-outline-view-model";

export type OutlineItem = { id: string; label: string };

/**
 * Google Docs-style outline: a sticky list on the left of the event page (a sticky bar on phones).
 * Clicking scrolls smoothly to the section; the section being read is highlighted.
 */
export default function EventOutline({ title, items, registrationUrl }: { title: string; items: OutlineItem[]; registrationUrl: string | null }) {
  const { state, actions } = useEventOutlineViewModel(items.map((i) => i.id));
  return (
    <nav className="outline" aria-label={`${title} sections`}>
      <div className="outline-title">{title}</div>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={state.active === i.id ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                actions.onSectionPress(i.id);
              }}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
      {registrationUrl && (
        <a href={registrationUrl} className="btn btn-small outline-cta" target="_blank" rel="noopener noreferrer">Get badges</a>
      )}
    </nav>
  );
}
