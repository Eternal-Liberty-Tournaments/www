import type { SessionStore, Unsubscribe } from "@/domain/repositories";

const KEY = "elt.session";

/**
 * Keeps the session token in localStorage so people stay signed in between visits, and tells the header and the
 * account page when it changes (also across tabs, via the storage event).
 * Storage can be unavailable (private mode, blocked), so every access is guarded; the session then lasts for the page.
 */
export class BrowserSessionStore implements SessionStore {
  private memory: string | null = null;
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
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* nothing stored */
    }
    this.emit();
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
