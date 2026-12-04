"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ACCOUNT_PATH } from "@/features/account/account-view-model";
import { initialsOf } from "./account-menu-reducer";
import { useAccountMenuViewModel } from "./account-menu-view-model";

/** Header: "Sign in" when signed out; the person's photo with an Account / Sign out menu when signed in. */
export default function AccountMenu() {
  const { state, actions } = useAccountMenuViewModel();
  const root = useRef<HTMLDivElement>(null);
  const menuOpen = state.status === "signedIn" && state.menuOpen;

  // Close on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => !root.current?.contains(e.target as Node) && actions.onMenuDismiss();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && actions.onMenuDismiss();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, actions]);

  if (state.status === "checking") return <span className="avatar-slot" aria-hidden="true" />;
  if (state.status === "signedOut") return <Link href={ACCOUNT_PATH} className="nav-account">Sign in</Link>;

  const { profile } = state;
  return (
    <div className="account-menu" ref={root}>
      <button
        className="avatar-button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Account menu for ${profile.displayName}`}
        onClick={actions.onMenuPress}
      >
        {profile.avatarUrl
          // eslint-disable-next-line @next/next/no-img-element -- remote avatar, static export
          ? <img src={profile.avatarUrl} alt="" width={38} height={38} referrerPolicy="no-referrer" />
          : <span>{initialsOf(profile.displayName)}</span>}
      </button>
      {menuOpen && (
        <div className="account-dropdown" role="menu">
          <div className="account-dropdown-head">
            <div>{profile.displayName}</div>
            {profile.email && <div className="muted" style={{ fontSize: 13 }}>{profile.email}</div>}
          </div>
          <Link href={ACCOUNT_PATH} role="menuitem" onClick={actions.onMenuDismiss}>Account</Link>
          <button role="menuitem" onClick={actions.onSignOutPress}>Sign out</button>
        </div>
      )}
    </div>
  );
}
