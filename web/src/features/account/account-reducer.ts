import type { DomainError, Profile } from "@/domain/models";

// Pure state + reducer for the account page (sign in / profile). No React, no I/O.

export type SignInError = "cancelled" | "failed" | "expired";

export type AccountState =
  | { status: "checking" }
  | { status: "signedOut"; providers: string[]; error: SignInError | null }
  | { status: "signedIn"; profile: Profile; saving: boolean; saveError: DomainError | "invalidName" | null }
  | { status: "unavailable"; error: DomainError };

export type AccountAction =
  | { type: "sessionMissing" }
  | { type: "providersReceived"; providers: string[] }
  | { type: "loginErrorReceived"; error: SignInError }
  | { type: "profileReceived"; profile: Profile }
  | { type: "profileLoadFailed"; error: DomainError }
  | { type: "displayNameSubmitted" }
  | { type: "displayNameRejected"; error: DomainError | "invalidName" }
  | { type: "signedOut" };

export const initialAccountState: AccountState = { status: "checking" };

export const MAX_DISPLAY_NAME = 60;

/** Same rule as the backend: trimmed, 1–60 characters. */
export const isValidDisplayName = (name: string) => {
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_DISPLAY_NAME;
};

const signedOut = (state: AccountState, error: SignInError | null = null): AccountState => ({
  status: "signedOut",
  providers: state.status === "signedOut" ? state.providers : [],
  error,
});

export function accountReducer(state: AccountState, action: AccountAction): AccountState {
  switch (action.type) {
    case "sessionMissing":
    case "signedOut":
      return signedOut(state, state.status === "signedOut" ? state.error : null);
    case "providersReceived":
      return state.status === "signedOut" ? { ...state, providers: action.providers } : state;
    case "loginErrorReceived":
      return signedOut(state, action.error);
    case "profileReceived":
      return { status: "signedIn", profile: action.profile, saving: false, saveError: null };
    case "profileLoadFailed":
      return action.error === "unauthorized" ? signedOut(state, "expired") : { status: "unavailable", error: action.error };
    case "displayNameSubmitted":
      return state.status === "signedIn" ? { ...state, saving: true, saveError: null } : state;
    case "displayNameRejected":
      return state.status === "signedIn" ? { ...state, saving: false, saveError: action.error } : state;
  }
}
