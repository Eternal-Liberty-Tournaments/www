import type { AccountRole, Event, LiveUpdate, Note, Profile, Tournament, TournamentStatus } from "@/domain/models";
import type { EventDto, LiveUpdateDto, NoteDto, ProfileDto, TournamentDto } from "./contract";

const statuses: TournamentStatus[] = ["NotStarted", "CheckIn", "InProgress", "Finished"];

export const toTournament = (dto: TournamentDto): Tournament => ({
  id: dto.id,
  name: dto.name,
  format: dto.format,
  startsAt: dto.startsAt,
  entryFeeCents: dto.entryFeeCents ?? null,
  playerCap: dto.playerCap ?? null,
  registeredCount: dto.registeredCount ?? null,
  status: statuses.find((s) => s === dto.status) ?? "NotStarted",
  isMainEvent: dto.isMainEvent ?? true,
  imageUrl: dto.imageUrl ?? null,
});

export const toEvent = (dto: EventDto): Event => ({
  slug: dto.slug,
  name: dto.name,
  venue: dto.venue,
  city: dto.city,
  startDate: dto.startDate,
  endDate: dto.endDate,
  registrationUrl: dto.registrationUrl ?? null,
  tournaments: (dto.tournaments ?? []).map(toTournament),
});

export const toNote = (dto: NoteDto): Note => ({
  id: dto.id,
  tournamentId: dto.tournamentId ?? null,
  tag: dto.tag,
  text: dto.text,
  postedAt: dto.postedAt,
});

export function toLiveUpdate(dto: LiveUpdateDto): LiveUpdate {
  const id = dto.tournamentId;
  switch (dto.type) {
    case "checkin.started": return { kind: "checkInStarted", tournamentId: id };
    case "round.published": return { kind: "roundPublished", tournamentId: id, round: dto.round };
    case "round.started": return { kind: "roundStarted", tournamentId: id, round: dto.round, clockSecondsLeft: dto.clockSecondsLeft ?? null };
    case "round.ended": return { kind: "roundEnded", tournamentId: id, round: dto.round };
    case "result.reported": return { kind: "resultReported", tournamentId: id, round: dto.round ?? null, table: dto.table ?? null };
    case "registration.changed": return { kind: "registrationChanged", tournamentId: id, registeredCount: dto.registeredCount ?? null };
    case "tournament.finished": return { kind: "finished", tournamentId: id };
    case "note.posted": return { kind: "notePosted", tournamentId: id, note: toNote(dto.note) };
  }
}

const roles: AccountRole[] = ["admin"];

export const toProfile = (dto: ProfileDto): Profile => ({
  userId: dto.userId,
  displayName: dto.displayName,
  email: dto.email ?? null,
  avatarUrl: dto.avatarUrl ?? null,
  roles: (dto.roles ?? []).flatMap((r) => roles.filter((known) => known === r)),
  linkedProviders: dto.linkedProviders ?? [],
});
