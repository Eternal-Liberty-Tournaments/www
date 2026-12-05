"use client";

import { useEffect, useMemo, useReducer } from "react";
import type { AccountRepository, SessionStore } from "@/domain/repositories";
import { accountRepository, sessionStore } from "@/app-container";
import { accountMenuReducer, initialAccountMenuState } from "./account-menu-reducer";

/** Header account menu: loads the signed-in profile and keeps it in sync with sign-in/sign-out anywhere on the site. */
export function useAccountMenuViewModel(
  accounts: AccountRepository = accountRepository,
  session: SessionStore = sessionStore,
) {
  const [state, dispatch] = useReducer(accountMenuReducer, initialAccountMenuState);

  useEffect(() => {
    let latest = 0;
    const load = async () => {
      const attempt = ++latest;
      const token = session.read();
      if (!token) return dispatch({ type: "sessionMissing" });
      // Show the last known profile right away; refresh it from the server in the background.
      const cached = session.readProfile();
      if (cached) dispatch({ type: "profileReceived", profile: cached });
      const result = await accounts.getProfile(token);
      if (attempt !== latest) return; // a newer change arrived meanwhile
      if (result.ok) {
        session.writeProfile(result.value);
        dispatch({ type: "profileReceived", profile: result.value });
      }
      else if (result.error === "unauthorized") dispatch({ type: "sessionMissing" });
      // Network errors keep showing the last state; the next change or visit retries.
    };
    load();
    const unsubscribe = session.subscribe(load);
    return () => {
      latest = -1;
      unsubscribe();
    };
  }, [accounts, session]);

  const actions = useMemo(
    () => ({
      onMenuPress: () => dispatch({ type: "menuPressed" }),
      onMenuDismiss: () => dispatch({ type: "menuDismissed" }),
      onSignOutPress: async () => {
        const token = session.read();
        dispatch({ type: "signedOut" });
        session.clear();
        if (token) await accounts.signOut(token);
      },
    }),
    [accounts, session],
  );

  return { state, actions };
}
