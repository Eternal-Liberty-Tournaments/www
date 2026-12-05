import type { Profile } from "@/domain/models";
import type { SessionStore, Unsubscribe } from "@/domain/repositories";

const KEY = "elt.session";
const PROFILE_KEY = "elt.profile";

/**
 * Keeps the session token in localStorage so people stay signed in between visits, and tells the header and the
 * account page when it changes (also across tabs, via the storage event).
 * Storage can be unavailable (private mode, blocked), so every access is guarded; the session then lasts for the page.
 */
export class BrowserSessionStore implements SessionStore {
  private memory: string | null = null;
  private profile: Profile | null = null;
  private readonly listeners = new Set<() => void>();

  read(): string | null {
    try {
      return window.localStorage.getItem(KEY) ?? this.memory;
    } catch {
      return this.memory;
    }
  }

  write(token: string): void {
    this.memory = token;
    try {
      window.localStorage.setItem(KEY, token);
    } catch {
      /* memory only */
    }
    this.emit();
  }

  clear(): void {
    this.memory = null;
    this.profile = null;
    try {
      window.localStorage.removeItem(KEY);
      window.localStorage.removeItem(PROFILE_KEY);
    } catch {
      /* nothing stored */
    }
    this.emit();
  }

  readProfile(): Profile | null {
    if (this.read() === null) return null;
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      return raw ? (JSON.parse(raw) as Profile) : this.profile;
    } catch {
      return this.profile;
    }
  }

  writeProfile(profile: Profile): void {
    this.profile = profile;
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* memory only */
    }
  }

  announceProfileChange(): void {
    this.emit();
  }

  subscribe(listener: () => void): Unsubscribe {
    this.listeners.add(listener);
    const onStorage = (e: StorageEvent) => e.key === KEY && listener();
    window.addEventListener("storage", onStorage);
    return () => {
      this.listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }
}
