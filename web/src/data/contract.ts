// Wire format of our API. MUST match shared/contract/.../Dtos.kt (the Kotlin tests lock the JSON shape).

export type TournamentDto = {
  id: string;
  name: string;
  format: string;
  startsAt: string;
  entryFeeCents?: number;
  playerCap?: number;
  registeredCount?: number;
  status?: string;
  isMainEvent?: boolean;
  imageUrl?: string;
};

export type EventDto = {
  slug: string;
  name: string;
  venue: string;
  city: string;
  startDate: string;
  endDate: string;
  registrationUrl?: string;
  tournaments?: TournamentDto[];
};

export type NoteDto = { id: string; tournamentId?: string; tag: string; text: string; postedAt: string };

export type LiveUpdateDto =
  | { type: "checkin.started"; tournamentId: string }
  | { type: "round.published"; tournamentId: string; round: number }
  | { type: "round.started"; tournamentId: string; round: number; clockSecondsLeft?: number }
  | { type: "round.ended"; tournamentId: string; round: number }
  | { type: "result.reported"; tournamentId: string; round?: number; table?: number }
  | { type: "registration.changed"; tournamentId: string; registeredCount?: number }
  | { type: "tournament.finished"; tournamentId: string }
  | { type: "note.posted"; tournamentId: string; note: NoteDto };

export type ProfileDto = {
  userId: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  roles?: string[];
  linkedProviders?: string[];
};

export type SessionDto = { token: string; profile: ProfileDto };
