import type { LiveUpdate } from "@/domain/models";

// Pure state + reducer for the live tournament view model. No React, no I/O: unit-tested directly.

export type LiveTournamentState =
  | { status: "connecting"; lastText: string | null }
  | { status: "live"; text: string | null }
  | { status: "disconnected"; lastText: string | null };

export type LiveTournamentAction =
  | { type: "connectionOpened" }
  | { type: "liveUpdateReceived"; update: LiveUpdate }
  | { type: "connectionLost" }
  | { type: "retryPressed" };

export const initialLiveTournamentState: LiveTournamentState = { status: "connecting", lastText: null };

const lastTextOf = (s: LiveTournamentState) => (s.status === "live" ? s.text : s.lastText);

export function liveTournamentReducer(state: LiveTournamentState, action: LiveTournamentAction): LiveTournamentState {
  switch (action.type) {
    case "connectionOpened":
      return { status: "live", text: lastTextOf(state) };
    case "liveUpdateReceived":
      return { status: "live", text: describe(action.update) ?? lastTextOf(state) };
    case "connectionLost":
      return { status: "disconnected", lastText: lastTextOf(state) };
    case "retryPressed":
      return { status: "connecting", lastText: lastTextOf(state) };
  }
}

export function describe(update: LiveUpdate): string | null {
  switch (update.kind) {
    case "checkInStarted": return "Check-in is open";
    case "roundPublished": return `Round ${update.round} pairings are up`;
    case "roundStarted": return `Round ${update.round} in progress`;
    case "roundEnded": return `Round ${update.round} finished`;
    case "resultReported": return null; // too granular for a status line
    case "registrationChanged": return update.registeredCount == null ? null : `${update.registeredCount} registered`;
    case "finished": return "Final standings posted";
    case "notePosted": return `${update.note.tag}: ${update.note.text}`;
  }
}
