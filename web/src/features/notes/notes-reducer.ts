import type { DomainError, Note } from "@/domain/models";

// Pure state + reducer for the ELT notes panel. No React, no I/O.

export type NotesState =
  | { status: "loading" }
  | { status: "content"; notes: Note[] }
  | { status: "empty" }
  | { status: "error"; error: DomainError };

export type NotesAction =
  | { type: "notesReceived"; notes: Note[] }
  | { type: "loadFailed"; error: DomainError }
  | { type: "notePostedReceived"; note: Note }
  | { type: "retryPressed" };

export const initialNotesState: NotesState = { status: "loading" };

export function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case "notesReceived":
      return action.notes.length ? { status: "content", notes: action.notes } : { status: "empty" };
    case "loadFailed":
      return { status: "error", error: action.error };
    case "notePostedReceived": {
      const existing = state.status === "content" ? state.notes : [];
      if (existing.some((n) => n.id === action.note.id)) return state;
      return { status: "content", notes: [action.note, ...existing] };
    }
    case "retryPressed":
      return { status: "loading" };
  }
}
