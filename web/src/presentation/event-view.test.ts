import { describe, expect, it } from "vitest";
import type { Tournament } from "@/domain/models";
import type { AnnouncedMainEvent } from "@/content/events";
import { availableActions, buildSchedule, formatDayTitle, mainEventCards, registrationLabel } from "./event-view";

const t = (id: string, startsAt: string, extra: Partial<Tournament> = {}): Tournament => ({
  id, name: id, format: "Legacy", startsAt, entryFeeCents: 10500, playerCap: 128, registeredCount: 32,
  status: "NotStarted", isMainEvent: true, imageUrl: null, ...extra,
});

describe("event-view", () => {
  it("titles days in venue-local terms", () => expect(formatDayTitle("2027-02-06")).toBe("Saturday, Feb 6"));

  it("merges tournaments and schedule notes per day, sorted by time", () => {
    const days = buildSchedule(
      [t("vintage", "2027-02-07T10:30"), t("premodern", "2027-02-07T09:30"), t("legacy", "2027-02-06T10:30")],
      [{ day: "2027-02-07", time: "9:00 AM", label: "Pods" }, { day: "2027-02-06", time: "3:00 PM", label: "Pods" }],
    );
    expect(days.map((d) => d.title)).toEqual(["Saturday, Feb 6", "Sunday, Feb 7"]);
    expect(days[1].items.map((i) => i.label)).toEqual(["Pods", "premodern", "vintage"]);
    expect(days[0].items.map((i) => i.time)).toEqual(["10:30 AM", "3:00 PM"]);
  });

  const announced = (id: string, day: string, time: string): AnnouncedMainEvent => ({
    tournamentId: id, name: `${id} main`, format: "Vintage", day, time, fee: "$250", cap: 64, summary: "6 rounds", registerUrl: `https://reg/${id}`,
  });

  it("adds announced main events the platform doesn't list yet, with registration links", () => {
    const days = buildSchedule([t("legacy", "2027-02-06T10:30")], [], [announced("legacy", "2027-02-06", "10:30 AM"), announced("vintage", "2027-02-07", "10:30 AM")]);
    expect(days[0].items).toHaveLength(1);
    expect(days[0].items[0]).toMatchObject({ tournamentId: "legacy", registerUrl: "https://reg/legacy", detail: "6 rounds", isMainEvent: true });
    expect(days[1].items[0]).toMatchObject({ label: "vintage main", registerUrl: "https://reg/vintage", isMainEvent: true });
    expect(days[1].items[0].tournamentId).toBeUndefined();
  });

  it("lists main event cards in time order, live data first-class", () => {
    const cards = mainEventCards(
      [t("legacy", "2027-02-06T10:30")],
      [announced("vintage", "2027-02-07", "10:30 AM"), announced("premodern", "2027-02-07", "9:30 AM")],
      (c) => (c == null ? null : `$${c / 100}`),
    );
    expect(cards.map((c) => c.key)).toEqual(["legacy", "premodern", "vintage"]);
    expect(cards[0]).toMatchObject({ fee: "$105", registeredCount: 32, tournamentId: "legacy", registerUrl: "https://topdeck.gg/event/legacy" });
    expect(cards[1]).toMatchObject({ when: "Sunday, Feb 7 · 9:30 AM", tournamentId: null });
  });

  it("labels registration with and without caps", () => {
    expect(registrationLabel(t("a", "2027-02-06T10:30"))).toEqual({ text: "32 / 128 registered", percent: 25 });
    expect(registrationLabel(t("b", "2027-02-06T10:30", { playerCap: null }))).toEqual({ text: "32 registered", percent: null });
    expect(registrationLabel(t("c", "2027-02-06T10:30", { registeredCount: null })).percent).toBeNull();
  });

  it("derives actions from the live status", () => {
    const before = Object.fromEntries(availableActions("NotStarted").map((a) => [a.label, a.state]));
    const live = Object.fromEntries(availableActions("InProgress").map((a) => [a.label, a.state]));
    expect(before["Register"]).toBe("available");
    expect(before["Find my table"]).toBe("notYet");
    expect(live["Register"]).toBe("closed");
    expect(live["Report match result"]).toBe("available");
    expect(availableActions("Finished").find((a) => a.label === "Top 8 decklists")?.state).toBe("available");
  });
});
