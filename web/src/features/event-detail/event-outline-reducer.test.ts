import { describe, expect, it } from "vitest";
import { CLICK_LOCK_MS, initialOutlineState, outlineReducer } from "./event-outline-reducer";

describe("outlineReducer", () => {
  it("highlights the first section in view while scrolling", () => {
    const s = outlineReducer(initialOutlineState("top"), { type: "sectionsInView", ids: ["schedule", "main"], now: 1000 });
    expect(s.active).toBe("schedule");
  });

  it("a click highlights right away and holds while the page scrolls there", () => {
    const clicked = outlineReducer(initialOutlineState("top"), { type: "sectionPressed", id: "guests", now: 1000 });
    expect(clicked.active).toBe("guests");
    expect(outlineReducer(clicked, { type: "sectionsInView", ids: ["schedule"], now: 1200 }).active).toBe("guests");
    expect(outlineReducer(clicked, { type: "sectionsInView", ids: ["venue"], now: 1000 + CLICK_LOCK_MS + 1 }).active).toBe("venue");
  });

  it("keeps the same state object when nothing changes", () => {
    const s = initialOutlineState("top");
    expect(outlineReducer(s, { type: "sectionsInView", ids: ["top"], now: 5 })).toBe(s);
    expect(outlineReducer(s, { type: "sectionsInView", ids: [], now: 5 })).toBe(s);
  });
});
