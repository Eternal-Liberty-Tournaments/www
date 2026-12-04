import type { Event, LiveUpdate, Outcome } from "./models";

// Ports: the domain says WHAT it needs; src/data decides HOW (HTTP, SSE, fakes in tests).

export interface EventRepository {
  getEvents(): Promise<Outcome<Event[]>>;
  getEvent(slug: string): Promise<Outcome<Event>>;
}

export type Unsubscribe = () => void;

export interface LiveUpdateSource {
  subscribe(
    tournamentId: string,
    handlers: {
      onUpdate: (update: LiveUpdate) => void;
      onOpen: () => void;
      onError: () => void;
    },
  ): Unsubscribe;
}
