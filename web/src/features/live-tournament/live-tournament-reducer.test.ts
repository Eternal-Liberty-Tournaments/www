import { describe, expect, it } from "vitest";
import { initialLiveTournamentState, liveTournamentReducer } from "./live-tournament-reducer";

describe("liveTournamentReducer", () => {
  it("goes live when the connection opens", () => {
    expect(liveTournamentReducer(initialLiveTournamentState, { type: "connectionOpened" })).toEqual({ status: "live", text: null });
  });

  it("shows the latest update as text", () => {
    const state = liveTournamentReducer(initialLiveTournamentState, {
      type: "liveUpdateReceived",
      update: { kind: "roundPublished", tournamentId: "legacy-1", round: 3 },
    });
    expect(state).toEqual({ status: "live", text: "Round 3 pairings are up" });
  });

  it("keeps the previous text for updates too granular to show", () => {
    const live = { status: "live" as const, text: "Round 3 in progress" };
    const state = liveTournamentReducer(live, {
      type: "liveUpdateReceived",
      update: { kind: "resultReported", tournamentId: "legacy-1", round: 3, table: 12 },
    });
    expect(state).toEqual(live);
  });

  it("remembers the last text when the connection drops, and on retry", () => {
    const dropped = liveTournamentReducer({ status: "live", text: "Check-in is open" }, { type: "connectionLost" });
    expect(dropped).toEqual({ status: "disconnected", lastText: "Check-in is open" });
    expect(liveTournamentReducer(dropped, { type: "retryPressed" })).toEqual({ status: "connecting", lastText: "Check-in is open" });
  });
});
