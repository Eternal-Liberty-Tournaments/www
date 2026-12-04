"use client";

import { useEffect, useMemo, useReducer } from "react";
import type { LiveUpdate } from "@/domain/models";
import { initialLiveTournamentState, liveTournamentReducer } from "./live-tournament-reducer";
import type { LiveUpdateSource } from "@/domain/repositories";
import { liveUpdateSource as defaultSource } from "@/app-container";

/*
 * View-model hook: the web equivalent of a Kotlin ViewModel.
 *  1. ONE state value, a discriminated union (sealed class) — the single source of truth.
 *  2. A pure reducer; every action is named after what happened, never a command.
 *  3. The hook exposes `state` + `actions` whose names follow the same rule:
 *     user actions onXPress…, system actions onXReceived / onConnectionOpened…
 * The reducer lives in live-tournament-reducer.ts (pure TypeScript), unit-tested without React.
 */

export function useLiveTournamentViewModel(tournamentId: string, source: LiveUpdateSource = defaultSource) {
  const [state, dispatch] = useReducer(liveTournamentReducer, initialLiveTournamentState);
  const [connection, reconnect] = useReducer((n: number) => n + 1, 0);

  const actions = useMemo(
    () => ({
      // System actions
      onConnectionOpened: () => dispatch({ type: "connectionOpened" }),
      onLiveUpdateReceived: (update: LiveUpdate) => dispatch({ type: "liveUpdateReceived", update }),
      onConnectionLost: () => dispatch({ type: "connectionLost" }),
      // User actions
      onRetryPress: () => {
        dispatch({ type: "retryPressed" });
        reconnect();
      },
    }),
    [],
  );

  useEffect(
    () =>
      source.subscribe(tournamentId, {
        onOpen: actions.onConnectionOpened,
        onUpdate: actions.onLiveUpdateReceived,
        onError: actions.onConnectionLost,
      }),
    [tournamentId, source, actions, connection],
  );

  return { state, actions };
}
