// Pure state + reducer for the Upcoming / Past toggle on the Events page.

export type EventsTabsState = { status: "showing"; tab: "upcoming" | "past" };

export type EventsTabsAction = { type: "upcomingTabPressed" } | { type: "pastTabPressed" };

export const initialEventsTabsState: EventsTabsState = { status: "showing", tab: "upcoming" };

export function eventsTabsReducer(state: EventsTabsState, action: EventsTabsAction): EventsTabsState {
  switch (action.type) {
    case "upcomingTabPressed":
      return { ...state, tab: "upcoming" };
    case "pastTabPressed":
      return { ...state, tab: "past" };
  }
}
