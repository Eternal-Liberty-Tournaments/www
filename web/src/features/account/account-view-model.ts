"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import type { AccountRepository, SessionStore } from "@/domain/repositories";
import { accountRepository, sessionStore } from "@/app-container";
import { accountReducer, initialAccountState, isValidDisplayName, type SignInError } from "./account-reducer";
import { safeReturnPath } from "./return-to";

/** Path of the account page; providers send people back here with ?login_code= or ?login_error=. */
export const ACCOUNT_PATH = "/account/";

const loginErrors: Record<string, SignInError> = { cancelled: "cancelled" };

/** Survives the round trip to the sign-in provider (same tab). */
const RETURN_KEY = "elt.returnTo";
const readReturn = () => { try { return sessionStorage.getItem(RETURN_KEY); } catch { return null; } };
const writeReturn = (path: string | null) => {
  try { if (path) sessionStorage.setItem(RETURN_KEY, path); else sessionStorage.removeItem(RETURN_KEY); } catch { /* unavailable */ }
};

/** Restores the session, finishes a sign-in coming back from a provider, and handles profile actions. */
export function useAccountViewModel(
  accounts: AccountRepository = accountRepository,
  session: SessionStore = sessionStore,
) {
  const [state, dispatch] = useReducer(accountReducer, initialAccountState);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // React dev mode runs effects twice; a login code works only once.
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const loginCode = params.get("login_code");
    const loginError = params.get("login_error");
    const next = safeReturnPath(params.get("next"), ACCOUNT_PATH);
    if (next) writeReturn(next);
    if (loginCode || loginError || params.has("next")) window.history.replaceState(null, "", window.location.pathname);

    (async () => {
      if (loginCode) {
        const result = await accounts.exchangeLoginCode(loginCode);
        if (result.ok) {
          session.writeProfile(result.value.profile);
          session.write(result.value.token);
          const back = safeReturnPath(readReturn(), ACCOUNT_PATH);
          writeReturn(null);
          if (back) return window.location.replace(back); // back to the page they signed in from
          return dispatch({ type: "profileReceived", profile: result.value.profile });
        }
        return dispatch({ type: "loginErrorReceived", error: "failed" });
      }
      if (loginError) return dispatch({ type: "loginErrorReceived", error: loginErrors[loginError] ?? "failed" });

      const token = session.read();
      if (!token) return dispatch({ type: "sessionMissing" });
      const cached = session.readProfile();
      if (cached) dispatch({ type: "profileReceived", profile: cached });
      const profile = await accounts.getProfile(token);
      if (profile.ok) session.writeProfile(profile.value);
      if (!profile.ok && profile.error === "unauthorized") session.clear();
      dispatch(profile.ok ? { type: "profileReceived", profile: profile.value } : { type: "profileLoadFailed", error: profile.error });
    })();
  }, [accounts, session]);

  // Signed out from the header menu or another tab.
  useEffect(() => session.subscribe(() => session.read() === null && dispatch({ type: "signedOut" })), [session]);

  const signedOut = state.status === "signedOut";
  useEffect(() => {
    if (!signedOut) return;
    let cancelled = false;
    accounts.getProviders().then((r) => !cancelled && r.ok && dispatch({ type: "providersReceived", providers: r.value }));
    return () => {
      cancelled = true;
    };
  }, [signedOut, accounts]);

  const actions = useMemo(
    () => ({
      onSignInPress: (provider: string) => {
        window.location.assign(accounts.signInUrl(provider, `${window.location.origin}${ACCOUNT_PATH}`));
      },
      onDisplayNameSubmit: async (name: string) => {
        const token = session.read();
        if (!token) return dispatch({ type: "signedOut" });
        if (!isValidDisplayName(name)) return dispatch({ type: "displayNameRejected", error: "invalidName" });
        dispatch({ type: "displayNameSubmitted" });
        const result = await accounts.updateDisplayName(token, name.trim());
        dispatch(result.ok ? { type: "profileReceived", profile: result.value } : { type: "displayNameRejected", error: result.error });
        if (result.ok) {
          session.writeProfile(result.value);
          session.announceProfileChange();
        }
      },
      onSignOutPress: async () => {
        const token = session.read();
        session.clear();
        dispatch({ type: "signedOut" });
        if (token) await accounts.signOut(token);
      },
      onDeleteAccountPress: async () => {
        const token = session.read();
        if (!token) return dispatch({ type: "signedOut" });
        if (!window.confirm("Delete your Eternal Liberty account? This removes your profile and signs you out everywhere. It can't be undone.")) return;
        const result = await accounts.deleteAccount(token);
        if (!result.ok) return window.alert("We couldn't delete your account right now. Please try again in a moment.");
        session.clear();
        dispatch({ type: "signedOut" });
      },
      onRetryPress: () => window.location.reload(),
    }),
    [accounts, session],
  );

  return { state, actions };
}
