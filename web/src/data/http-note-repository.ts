import type { Note, Outcome } from "@/domain/models";
import type { NoteRepository } from "@/domain/repositories";
import type { NoteDto } from "./contract";
import { toNote } from "./mappers";

/** NoteRepository over our REST API (GET /tournaments/{id}/notes). Never throws. */
export class HttpNoteRepository implements NoteRepository {
  constructor(private readonly baseUrl: string) {}

  async getNotes(tournamentId: string): Promise<Outcome<Note[]>> {
    try {
      const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}/tournaments/${encodeURIComponent(tournamentId)}/notes`);
      if (!res.ok) return { ok: false, error: res.status === 404 ? "notFound" : "unknown" };
      return { ok: true, value: ((await res.json()) as NoteDto[]).map(toNote) };
    } catch {
      return { ok: false, error: "network" };
    }
  }
}
