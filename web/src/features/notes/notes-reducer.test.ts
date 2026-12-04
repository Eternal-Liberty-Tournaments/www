import { describe, expect, it } from "vitest";
import type { Note } from "@/domain/models";
import { initialNotesState, notesReducer } from "./notes-reducer";

const note = (id: string): Note => ({ id, tournamentId: "legacy", tag: "Schedule", text: `note ${id}`, postedAt: "2027-02-06T14:00:00Z" });

describe("notesReducer", () => {
  it("shows empty when there are no notes", () => {
    expect(notesReducer(initialNotesState, { type: "notesReceived", notes: [] })).toEqual({ status: "empty" });
  });

  it("prepends live notes and ignores duplicates", () => {
    const loaded = notesReducer(initialNotesState, { type: "notesReceived", notes: [note("1")] });
    const withLive = notesReducer(loaded, { type: "notePostedReceived", note: note("2") });
    expect(withLive).toEqual({ status: "content", notes: [note("2"), note("1")] });
    expect(notesReducer(withLive, { type: "notePostedReceived", note: note("2") })).toBe(withLive);
  });

  it("goes back to loading on retry after an error", () => {
    const failed = notesReducer(initialNotesState, { type: "loadFailed", error: "network" });
    expect(failed).toEqual({ status: "error", error: "network" });
    expect(notesReducer(failed, { type: "retryPressed" })).toEqual({ status: "loading" });
  });
});
