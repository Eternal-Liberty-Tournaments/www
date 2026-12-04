import type { SessionStore } from "@/domain/repositories";

const KEY = "elt.session";

/**
 * Keeps the session token in localStorage so people stay signed in between visits.
 * Storage can be unavailable (private mode, blocked), so every access is guarded; the session then lasts for the page.
 */
export class BrowserSessionStore implements SessionStore {
  private memory: string | null = null;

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
  }

  clear(): void {
    this.memory = null;
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* nothing stored */
    }
  }
}
