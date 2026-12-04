"use client";

import { useLiveTournamentViewModel } from "./live-tournament-view-model";
import styles from "./LiveTournamentStatus.module.css";

/** Stateless rendering of the view model's state. All logic lives in the hook/reducer. */
export default function LiveTournamentStatus({ tournamentId }: { tournamentId: string }) {
  const { state, actions } = useLiveTournamentViewModel(tournamentId);

  switch (state.status) {
    case "connecting":
      return state.lastText ? <p className={styles.row}><span className={styles.dotIdle} />{state.lastText}</p> : null;
    case "live":
      return state.text ? <p className={styles.row}><span className={styles.dotLive} />{state.text}</p> : null;
    case "disconnected":
      return (
        <p className={styles.row}>
          <span className={styles.dotIdle} />
          {state.lastText ?? "Live updates paused"}
          <button className={styles.retry} onClick={actions.onRetryPress}>Reconnect</button>
        </p>
      );
  }
}
