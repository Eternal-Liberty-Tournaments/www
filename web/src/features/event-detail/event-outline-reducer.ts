// Pure state + reducer for the event page outline (Google Docs style): which section is highlighted.

export type OutlineState = { active: string; /** Ignore scroll-spy briefly after a click, so the highlight doesn't jump while scrolling. */ lockedUntil: number };

export type OutlineAction =
  | { type: "sectionPressed"; id: string; now: number }
  | { type: "sectionsInView"; ids: string[]; now: number };

export const CLICK_LOCK_MS = 900;

export const initialOutlineState = (first: string): OutlineState => ({ active: first, lockedUntil: 0 });

export function outlineReducer(state: OutlineState, action: OutlineAction): OutlineState {
  switch (action.type) {
    case "sectionPressed":
      return { active: action.id, lockedUntil: action.now + CLICK_LOCK_MS };
    case "sectionsInView": {
      if (action.now < state.lockedUntil || action.ids.length === 0) return state;
      const top = action.ids[0];
      return top === state.active ? state : { ...state, active: top };
    }
  }
}
