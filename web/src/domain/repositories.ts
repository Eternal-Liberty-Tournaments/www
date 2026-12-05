import type { Event, LiveUpdate, Note, Outcome, Profile } from "./models";

// Ports: the domain says WHAT it needs; src/data decides HOW (HTTP, SSE, fakes in tests).

export interface EventRepository {
  getEvents(): Promise<Outcome<Event[]>>;
  getEvent(slug: string): Promise<Outcome<Event>>;
}

export interface NoteRepository {
  getNotes(tournamentId: string): Promise<Outcome<Note[]>>;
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

/** Sign-in and the signed-in person's own account. Session tokens are handled by the caller. */
export interface AccountRepository {
  /** Providers that can be used right now ("google", …). */
  getProviders(): Promise<Outcome<string[]>>;
  /** Address to send the browser to; the provider brings it back to `returnTo` with ?login_code= or ?login_error=. */
  signInUrl(provider: string, returnTo: string): string;
  exchangeLoginCode(code: string): Promise<Outcome<{ token: string; profile: Profile }>>;
  getProfile(token: string): Promise<Outcome<Profile>>;
  updateDisplayName(token: string, displayName: string): Promise<Outcome<Profile>>;
  signOut(token: string): Promise<Outcome<void>>;
  deleteAccount(token: string): Promise<Outcome<void>>;
}

/** Where the session token is kept between visits. */
export interface SessionStore {
  read(): string | null;
  write(token: string): void;
  /** Signs out locally: forgets the token and the cached profile. */
  clear(): void;
  /** Last profile seen, shown instantly on the next page load while it's refreshed in the background. */
  readProfile(): Profile | null;
  writeProfile(profile: Profile): void;
  /** Tell listeners the signed-in profile changed (e.g. a new display name) without a new token. */
  announceProfileChange(): void;
  /** Called on sign-in, sign-out and profile changes, in this tab and other tabs. */
  subscribe(listener: () => void): Unsubscribe;
}
