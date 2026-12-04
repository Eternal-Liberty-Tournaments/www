"use client";

import { useLiveTournamentViewModel } from "./live-tournament-view-model";
import styles from "./LiveTournamentStatus.module.css";

/** Stateless rendering of the view model's state. All logic lives in the hook/reducer. */
/** `allowRetry=false` when rendered inside a link (a button can't be nested in an anchor). */
export default function LiveTournamentStatus({ tournamentId, allowRetry = true }: { tournamentId: string; allowRetry?: boolean }) {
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
          {allowRetry && <button className={styles.retry} onClick={actions.onRetryPress}>Reconnect</button>}
        </p>
      );
  }
}
