import { describe, expect, it } from "vitest";
import { safeReturnPath, signInHref } from "./return-to";

describe("return-to", () => {
  it("accepts same-site paths only", () => {
    expect(safeReturnPath("/events/philadelphia-2027/#schedule", "/account/")).toBe("/events/philadelphia-2027/#schedule");
    expect(safeReturnPath("//evil.com/", "/account/")).toBeNull();
    expect(safeReturnPath("https://evil.com/", "/account/")).toBeNull();
    expect(safeReturnPath("/\\evil.com", "/account/")).toBeNull();
    expect(safeReturnPath(null, "/account/")).toBeNull();
  });

  it("never returns to the account page itself", () => {
    expect(safeReturnPath("/account/", "/account/")).toBeNull();
    expect(safeReturnPath("/account", "/account/")).toBeNull();
  });

  it("builds the header link", () => {
    expect(signInHref("/account/", "/events/")).toBe("/account/?next=%2Fevents%2F");
    expect(signInHref("/account/", "/account/")).toBe("/account/");
  });
});
