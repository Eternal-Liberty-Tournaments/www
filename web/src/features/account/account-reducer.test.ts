import { describe, expect, it } from "vitest";
import type { Profile } from "@/domain/models";
import { accountReducer, initialAccountState, isValidDisplayName } from "./account-reducer";

const profile: Profile = { userId: "u1", displayName: "Andre", email: "a@b.com", avatarUrl: null, roles: [], linkedProviders: ["google"] };

describe("accountReducer", () => {
  it("shows sign-in options when there is no session", () => {
    const out = accountReducer(initialAccountState, { type: "sessionMissing" });
    expect(out).toEqual({ status: "signedOut", providers: [], error: null });
    expect(accountReducer(out, { type: "providersReceived", providers: ["google"] })).toEqual({ status: "signedOut", providers: ["google"], error: null });
  });

  it("keeps the providers when a sign-in error comes back", () => {
    const out = accountReducer(accountReducer(initialAccountState, { type: "sessionMissing" }), { type: "providersReceived", providers: ["google"] });
    expect(accountReducer(out, { type: "loginErrorReceived", error: "cancelled" })).toEqual({ status: "signedOut", providers: ["google"], error: "cancelled" });
  });

  it("an expired session signs the person out with a message", () => {
    expect(accountReducer(initialAccountState, { type: "profileLoadFailed", error: "unauthorized" })).toEqual({
      status: "signedOut", providers: [], error: "expired",
    });
    expect(accountReducer(initialAccountState, { type: "profileLoadFailed", error: "network" })).toEqual({ status: "unavailable", error: "network" });
  });

  it("tracks saving a new display name", () => {
    const signedIn = accountReducer(initialAccountState, { type: "profileReceived", profile });
    const saving = accountReducer(signedIn, { type: "displayNameSubmitted" });
    expect(saving).toMatchObject({ status: "signedIn", saving: true });
    expect(accountReducer(saving, { type: "displayNameRejected", error: "invalidName" })).toMatchObject({ saving: false, saveError: "invalidName" });
    expect(accountReducer(saving, { type: "profileReceived", profile: { ...profile, displayName: "Tyler" } })).toEqual({
      status: "signedIn", profile: { ...profile, displayName: "Tyler" }, saving: false, saveError: null,
    });
  });

  it("signing out returns to the sign-in options", () => {
    const signedIn = accountReducer(initialAccountState, { type: "profileReceived", profile });
    expect(accountReducer(signedIn, { type: "signedOut" })).toEqual({ status: "signedOut", providers: [], error: null });
  });
});

describe("isValidDisplayName", () => {
  it("accepts 1–60 characters after trimming", () => {
    expect(isValidDisplayName("  Andre ")).toBe(true);
    expect(isValidDisplayName("   ")).toBe(false);
    expect(isValidDisplayName("x".repeat(61))).toBe(false);
  });
});
