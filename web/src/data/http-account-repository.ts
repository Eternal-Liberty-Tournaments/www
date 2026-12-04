import type { DomainError, Outcome, Profile } from "@/domain/models";
import type { AccountRepository } from "@/domain/repositories";
import type { ProfileDto, SessionDto } from "./contract";
import { toProfile } from "./mappers";

const errorFor = (status: number): DomainError =>
  status === 401 ? "unauthorized" : status === 404 ? "notFound" : "unknown";

/** AccountRepository over our REST API (/auth/*, /me). Never throws. */
export class HttpAccountRepository implements AccountRepository {
  private readonly base: string;

  constructor(baseUrl: string) {
    this.base = baseUrl.replace(/\/$/, "");
  }

  private async call<T>(path: string, init: RequestInit, read: (res: Response) => Promise<T>): Promise<Outcome<T>> {
    try {
      const res = await fetch(`${this.base}${path}`, init);
      if (!res.ok) return { ok: false, error: errorFor(res.status) };
      return { ok: true, value: await read(res) };
    } catch {
      return { ok: false, error: "network" };
    }
  }

  private static auth(token: string, extra: Record<string, string> = {}): RequestInit["headers"] {
    return { Authorization: `Bearer ${token}`, ...extra };
  }

  getProviders() {
    return this.call("/auth/providers", {}, async (res) => (await res.json()) as string[]);
  }

  signInUrl(provider: string, returnTo: string) {
    return `${this.base}/auth/${encodeURIComponent(provider)}/start?return_to=${encodeURIComponent(returnTo)}`;
  }

  exchangeLoginCode(code: string) {
    return this.call(
      "/auth/session",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) },
      async (res) => {
        const dto = (await res.json()) as SessionDto;
        return { token: dto.token, profile: toProfile(dto.profile) };
      },
    );
  }

  getProfile(token: string): Promise<Outcome<Profile>> {
    return this.call("/me", { headers: HttpAccountRepository.auth(token) }, async (res) => toProfile((await res.json()) as ProfileDto));
  }

  updateDisplayName(token: string, displayName: string): Promise<Outcome<Profile>> {
    return this.call(
      "/me",
      { method: "PATCH", headers: HttpAccountRepository.auth(token, { "Content-Type": "application/json" }), body: JSON.stringify({ displayName }) },
      async (res) => toProfile((await res.json()) as ProfileDto),
    );
  }

  signOut(token: string): Promise<Outcome<void>> {
    return this.call("/auth/logout", { method: "POST", headers: HttpAccountRepository.auth(token) }, async () => undefined);
  }

  deleteAccount(token: string): Promise<Outcome<void>> {
    return this.call("/me", { method: "DELETE", headers: HttpAccountRepository.auth(token) }, async () => undefined);
  }
}
