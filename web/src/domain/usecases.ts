import type { Event, Outcome } from "./models";
import { isUpcoming } from "./models";
import type { EventRepository } from "./repositories";

// Use cases: one function per business operation. Same rules as shared:domain in Kotlin.

export type EventsOverview = { upcoming: Event[]; past: Event[] };

export function makeGetEventsOverview(events: EventRepository, today: () => string) {
  return async (): Promise<Outcome<EventsOverview>> => {
    const result = await events.getEvents();
    if (!result.ok) return result;
    const date = today();
    const sorted = [...result.value].sort((a, b) => a.startDate.localeCompare(b.startDate));
    return {
      ok: true,
      value: {
        upcoming: sorted.filter((e) => isUpcoming(e, date)),
        past: sorted.filter((e) => !isUpcoming(e, date)).reverse(),
      },
    };
  };
}

/** Main events first, then by start time. */
export function makeGetEventDetail(events: EventRepository) {
  return async (slug: string): Promise<Outcome<Event>> => {
    const result = await events.getEvent(slug);
    if (!result.ok) return result;
    const tournaments = [...result.value.tournaments].sort(
      (a, b) => Number(b.isMainEvent) - Number(a.isMainEvent) || a.startsAt.localeCompare(b.startsAt),
    );
    return { ok: true, value: { ...result.value, tournaments } };
  };
}
