"use client";

import { useState } from "react";
import type { Profile } from "@/domain/models";
import { errorMessage } from "@/presentation/format";
import { MAX_DISPLAY_NAME, type AccountState } from "./account-reducer";
import { useAccountViewModel } from "./account-view-model";

const providerLabels: Record<string, string> = { google: "Google", topdeck: "TopDeck", apple: "Apple" };
const signInErrors = {
  cancelled: "Sign-in was cancelled. You can try again whenever you're ready.",
  failed: "We couldn't sign you in. Please try again.",
  expired: "Your session has ended. Please sign in again.",
} as const;

/** Sign in / sign up when signed out; profile when signed in. */
export default function AccountPanel() {
  const { state, actions } = useAccountViewModel();
  switch (state.status) {
    case "checking":
      return <p className="muted">Loading…</p>;
    case "unavailable":
      return (
        <div className="card">
          <p>{errorMessage(state.error)}</p>
          <button className="btn-outline" onClick={actions.onRetryPress}>Try again</button>
        </div>
      );
    case "signedOut":
      return <SignIn state={state} onSignInPress={actions.onSignInPress} />;
    case "signedIn":
      return (
        <ProfileView
          profile={state.profile}
          saving={state.saving}
          saveError={state.saveError}
          onDisplayNameSubmit={actions.onDisplayNameSubmit}
          onSignOutPress={actions.onSignOutPress}
          onDeleteAccountPress={actions.onDeleteAccountPress}
        />
      );
  }
}

function SignIn({ state, onSignInPress }: { state: Extract<AccountState, { status: "signedOut" }>; onSignInPress: (provider: string) => void }) {
  return (
    <div className="card card-gold" style={{ maxWidth: 520 }}>
      <h2 style={{ fontSize: 30, marginBottom: 8 }}>Sign in or create an account</h2>
      <p className="soft" style={{ marginTop: 0 }}>
        One account for event updates, your player history and, soon, linking your tournament profile.
      </p>
      {state.error && <p role="alert" style={{ color: "var(--gold)" }}>{signInErrors[state.error]}</p>}
      <div className="stack" style={{ gap: 10, marginTop: 16 }}>
        {state.providers.map((p) => (
          <button key={p} className="btn" onClick={() => onSignInPress(p)}>Continue with {providerLabels[p] ?? p}</button>
        ))}
        {state.providers.length === 0 && <p className="muted">Sign-in is coming soon.</p>}
      </div>
      <p className="muted" style={{ fontSize: 13, marginTop: 16 }}>
        New here? Continuing creates your account. See our <a href="/legal/#privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}

function ProfileView({
  profile, saving, saveError, onDisplayNameSubmit, onSignOutPress, onDeleteAccountPress,
}: {
  profile: Profile;
  saving: boolean;
  saveError: string | null;
  onDisplayNameSubmit: (name: string) => void;
  onSignOutPress: () => void;
  onDeleteAccountPress: () => void;
}) {
  const [name, setName] = useState(profile.displayName);
  const initials = profile.displayName.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="stack" style={{ maxWidth: 720, gap: 24 }}>
      <div className="card card-gold" style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote avatar, static export
          <img src={profile.avatarUrl} alt="" width={72} height={72} referrerPolicy="no-referrer" style={{ borderRadius: "50%", border: "1px solid var(--gold)" }} />
        ) : (
          <div aria-hidden="true" style={{ width: 72, height: 72, borderRadius: "50%", border: "1px solid var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)", fontSize: 26 }}>
            {initials}
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 30 }}>{profile.displayName}</div>
          {profile.email && <div className="muted">{profile.email}</div>}
          <div className="chips" style={{ marginTop: 8 }}>
            <span className="chip">Player</span>
            {profile.roles.includes("admin") && <span className="chip" style={{ borderColor: "var(--gold)", color: "var(--gold)" }}>Admin</span>}
          </div>
        </div>
      </div>

      <form
        className="card stack"
        style={{ gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          onDisplayNameSubmit(name);
        }}
      >
        <label htmlFor="display-name" className="eyebrow">Display name</label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            id="display-name"
            className="input"
            value={name}
            maxLength={MAX_DISPLAY_NAME}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: "1 1 240px" }}
          />
          <button className="btn" type="submit" disabled={saving || name.trim() === profile.displayName}>{saving ? "Saving…" : "Save"}</button>
        </div>
        {saveError && <div role="alert" style={{ color: "var(--gold)", fontSize: 15 }}>{saveError === "invalidName" ? `Use 1–${MAX_DISPLAY_NAME} characters.` : "Couldn't save. Please try again."}</div>}
      </form>

      <div className="card">
        <div className="eyebrow">Sign-in methods</div>
        {["google", "topdeck"].map((p) => (
          <div key={p} className="row">
            <span>{providerLabels[p]}</span>
            <span className="muted">{profile.linkedProviders.includes(p) ? "Linked" : p === "topdeck" ? "Coming soon" : "Not linked"}</span>
          </div>
        ))}
      </div>

      <div className="btn-row">
        <button className="btn-outline" onClick={onSignOutPress}>Sign out</button>
        <button className="btn-outline" onClick={onDeleteAccountPress} style={{ borderColor: "#7a3a2e", color: "#e07b63" }}>Delete account</button>
      </div>
    </div>
  );
}
