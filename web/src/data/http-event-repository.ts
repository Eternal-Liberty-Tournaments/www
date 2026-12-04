import type { DomainError, Event, Outcome } from "@/domain/models";
import type { EventRepository } from "@/domain/repositories";
import type { EventDto } from "./contract";
import { toEvent } from "./mappers";

/** EventRepository over our REST API. Never throws: failures become a DomainError. */
export class HttpEventRepository implements EventRepository {
  constructor(private readonly baseUrl: string) {}

  getEvents(): Promise<Outcome<Event[]>> {
    return this.get("/events", (dtos: EventDto[]) => dtos.map(toEvent));
  }

  getEvent(slug: string): Promise<Outcome<Event>> {
    return this.get(`/events/${encodeURIComponent(slug)}`, (dto: EventDto) => toEvent(dto));
  }

  private async get<D, T>(path: string, map: (dto: D) => T): Promise<Outcome<T>> {
    try {
      const res = await fetch(this.baseUrl.replace(/\/$/, "") + path);
      if (!res.ok) return { ok: false, error: statusToError(res.status) };
      return { ok: true, value: map((await res.json()) as D) };
    } catch {
      return { ok: false, error: "network" };
    }
  }
}

function statusToError(status: number): DomainError {
  if (status === 404) return "notFound";
  if (status === 401 || status === 403) return "unauthorized";
  return "unknown";
}
