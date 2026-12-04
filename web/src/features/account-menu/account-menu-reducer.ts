import type { Profile } from "@/domain/models";

// Pure state + reducer for the header account menu. No React, no I/O.

export type AccountMenuState =
  | { status: "checking" }
  | { status: "signedOut" }
  | { status: "signedIn"; profile: Profile; menuOpen: boolean };

export type AccountMenuAction =
  | { type: "profileReceived"; profile: Profile }
  | { type: "sessionMissing" }
  | { type: "menuPressed" }
  | { type: "menuDismissed" }
  | { type: "signedOut" };

export const initialAccountMenuState: AccountMenuState = { status: "checking" };

export function accountMenuReducer(state: AccountMenuState, action: AccountMenuAction): AccountMenuState {
  switch (action.type) {
    case "profileReceived":
      return { status: "signedIn", profile: action.profile, menuOpen: state.status === "signedIn" && state.menuOpen };
    case "sessionMissing":
    case "signedOut":
      return { status: "signedOut" };
    case "menuPressed":
      return state.status === "signedIn" ? { ...state, menuOpen: !state.menuOpen } : state;
    case "menuDismissed":
      return state.status === "signedIn" && state.menuOpen ? { ...state, menuOpen: false } : state;
  }
}

/** Up to two initials for the avatar fallback ("Andre Tortolano" → "AT"). */
export const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
