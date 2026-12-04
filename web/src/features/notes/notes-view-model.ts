"use client";

import { useEffect, useMemo, useReducer } from "react";
import type { Note } from "@/domain/models";
import type { LiveUpdateSource, NoteRepository } from "@/domain/repositories";
import { liveUpdateSource, noteRepository } from "@/app-container";
import { initialNotesState, notesReducer } from "./notes-reducer";

/** Loads ELT notes for a tournament and prepends new ones as the server pushes them. */
export function useNotesViewModel(
  tournamentId: string,
  notes: NoteRepository = noteRepository,
  live: LiveUpdateSource = liveUpdateSource,
) {
  const [state, dispatch] = useReducer(notesReducer, initialNotesState);
  const [attempt, retry] = useReducer((n: number) => n + 1, 0);

  const actions = useMemo(
    () => ({
      onRetryPress: () => {
        dispatch({ type: "retryPressed" });
        retry();
      },
      onNotePostedReceived: (note: Note) => dispatch({ type: "notePostedReceived", note }),
    }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    notes.getNotes(tournamentId).then((result) => {
      if (cancelled) return;
      dispatch(result.ok ? { type: "notesReceived", notes: result.value } : { type: "loadFailed", error: result.error });
    });
    return () => {
      cancelled = true;
    };
  }, [tournamentId, notes, attempt]);

  useEffect(
    () =>
      live.subscribe(tournamentId, {
        onUpdate: (u) => u.kind === "notePosted" && actions.onNotePostedReceived(u.note),
        onOpen: () => {},
        onError: () => {},
      }),
    [tournamentId, live, actions],
  );

  return { state, actions };
}
