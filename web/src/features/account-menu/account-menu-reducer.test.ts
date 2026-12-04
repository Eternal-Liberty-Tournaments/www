import { describe, expect, it } from "vitest";
import type { Profile } from "@/domain/models";
import { accountMenuReducer, initialAccountMenuState, initialsOf } from "./account-menu-reducer";

const profile: Profile = { userId: "u1", displayName: "Andre Tortolano", email: null, avatarUrl: null, roles: [], linkedProviders: ["google"] };

describe("accountMenuReducer", () => {
  it("shows the avatar once the profile loads, menu closed", () => {
    expect(accountMenuReducer(initialAccountMenuState, { type: "profileReceived", profile })).toEqual({ status: "signedIn", profile, menuOpen: false });
  });

  it("toggles and dismisses the menu", () => {
    const signedIn = accountMenuReducer(initialAccountMenuState, { type: "profileReceived", profile });
    const open = accountMenuReducer(signedIn, { type: "menuPressed" });
    expect(open).toMatchObject({ menuOpen: true });
    expect(accountMenuReducer(open, { type: "menuPressed" })).toMatchObject({ menuOpen: false });
    expect(accountMenuReducer(open, { type: "menuDismissed" })).toMatchObject({ menuOpen: false });
    expect(accountMenuReducer(signedIn, { type: "menuDismissed" })).toBe(signedIn);
  });

  it("signing out goes back to the Sign in button", () => {
    const open = accountMenuReducer(accountMenuReducer(initialAccountMenuState, { type: "profileReceived", profile }), { type: "menuPressed" });
    expect(accountMenuReducer(open, { type: "signedOut" })).toEqual({ status: "signedOut" });
  });

  it("ignores menu presses when signed out", () => {
    const out = accountMenuReducer(initialAccountMenuState, { type: "sessionMissing" });
    expect(accountMenuReducer(out, { type: "menuPressed" })).toBe(out);
  });
});

describe("initialsOf", () => {
  it("uses up to two initials", () => {
    expect(initialsOf("Andre Tortolano")).toBe("AT");
    expect(initialsOf("tyler")).toBe("T");
    expect(initialsOf("  ")).toBe("?");
  });
});
