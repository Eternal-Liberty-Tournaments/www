"use client";

import { useMemo, useReducer, type ReactNode } from "react";
import { eventsTabsReducer, initialEventsTabsState } from "./events-tabs-reducer";

/** View-model hook + render. The lists themselves are server-rendered and passed in as children. */
function useEventsTabsViewModel() {
  const [state, dispatch] = useReducer(eventsTabsReducer, initialEventsTabsState);
  const actions = useMemo(
    () => ({
      onUpcomingTabPress: () => dispatch({ type: "upcomingTabPressed" }),
      onPastTabPress: () => dispatch({ type: "pastTabPressed" }),
    }),
    [],
  );
  return { state, actions };
}

export default function EventsTabs({ upcoming, past }: { upcoming: ReactNode; past: ReactNode }) {
  const { state, actions } = useEventsTabsViewModel();
  return (
    <>
      <div className="tabs" role="group" aria-label="Filter events" style={{ marginTop: 20 }}>
        <button className="tab" aria-pressed={state.tab === "upcoming"} onClick={actions.onUpcomingTabPress}>Upcoming</button>
        <button className="tab" aria-pressed={state.tab === "past"} onClick={actions.onPastTabPress}>Past</button>
      </div>
      <div style={{ marginTop: 24 }}>{state.tab === "upcoming" ? upcoming : past}</div>
    </>
  );
}
