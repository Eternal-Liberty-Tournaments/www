// Domain layer: plain types and rules. No React, no fetch, no Next.js imports.
// Mirrors shared:domain in Kotlin so the web and apps speak the same language.

export type TournamentStatus = "NotStarted" | "CheckIn" | "InProgress" | "Finished";

export type Tournament = {
  id: string;
  name: string;
  format: string;
  /** Venue-local start time, ISO without offset: "2027-02-06T10:30" */
  startsAt: string;
  entryFeeCents: number | null;
  playerCap: number | null;
  registeredCount: number | null;
  status: TournamentStatus;
  isMainEvent: boolean;
  imageUrl: string | null;
};

export type Event = {
  slug: string;
  name: string;
  venue: string;
  city: string;
  /** ISO dates: "2027-02-05" */
  startDate: string;
  endDate: string;
  registrationUrl: string | null;
  tournaments: Tournament[];
};

export type Note = { id: string; tournamentId: string | null; tag: string; text: string; postedAt: string };

/** Discriminated union = TypeScript's sealed class. */
export type LiveUpdate =
  | { kind: "checkInStarted"; tournamentId: string }
  | { kind: "roundPublished"; tournamentId: string; round: number }
  | { kind: "roundStarted"; tournamentId: string; round: number; clockSecondsLeft: number | null }
  | { kind: "roundEnded"; tournamentId: string; round: number }
  | { kind: "resultReported"; tournamentId: string; round: number | null; table: number | null }
  | { kind: "registrationChanged"; tournamentId: string; registeredCount: number | null }
  | { kind: "finished"; tournamentId: string }
  | { kind: "notePosted"; tournamentId: string; note: Note };

export type DomainError = "network" | "notFound" | "unauthorized" | "unknown";

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: DomainError };

export const isUpcoming = (event: Event, today: string): boolean => event.endDate >= today;

export type AccountRole = "admin";

/** The signed-in person. Sign-in providers are listed by id ("google", "topdeck"). */
export type Profile = {
  userId: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  roles: AccountRole[];
  linkedProviders: string[];
};
