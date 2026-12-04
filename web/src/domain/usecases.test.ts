import { describe, expect, it } from "vitest";
import type { Event, Outcome } from "./models";
import type { EventRepository } from "./repositories";
import { makeGetEventsOverview } from "./usecases";

const event = (slug: string, startDate: string, endDate: string): Event => ({
  slug, name: slug, venue: "Hamilton's Hand", city: "Philadelphia, PA", startDate, endDate, registrationUrl: null, tournaments: [],
});

const fakeRepo = (result: Outcome<Event[]>): EventRepository => ({
  getEvents: async () => result,
  getEvent: async () => ({ ok: false, error: "notFound" }),
});

describe("getEventsOverview", () => {
  it("splits upcoming (sorted) and past (newest first)", async () => {
    const getOverview = makeGetEventsOverview(
      fakeRepo({ ok: true, value: [event("later", "2027-06-01", "2027-06-02"), event("old", "2025-01-01", "2025-01-02"), event("philly", "2027-02-05", "2027-02-07"), event("older", "2024-01-01", "2024-01-02")] }),
      () => "2026-12-04",
    );

    const result = await getOverview();

    expect(result.ok && result.value.upcoming.map((e) => e.slug)).toEqual(["philly", "later"]);
    expect(result.ok && result.value.past.map((e) => e.slug)).toEqual(["old", "older"]);
  });

  it("passes failures through", async () => {
    const getOverview = makeGetEventsOverview(fakeRepo({ ok: false, error: "network" }), () => "2026-12-04");
    expect(await getOverview()).toEqual({ ok: false, error: "network" });
  });
});
