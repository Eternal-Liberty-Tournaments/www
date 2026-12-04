import { describe, expect, it } from "vitest";
import { formatDateRange, formatDayTime, formatFee } from "./format";

describe("format", () => {
  it("formats same-month ranges", () => expect(formatDateRange("2027-02-05", "2027-02-07")).toBe("Feb 5–7, 2027"));
  it("formats cross-month ranges", () => expect(formatDateRange("2027-01-30", "2027-02-01")).toBe("Jan 30 – Feb 1, 2027"));
  it("formats venue-local day and time", () => expect(formatDayTime("2027-02-06T10:30")).toBe("Sat 10:30 AM"));
  it("formats noon and midnight", () => {
    expect(formatDayTime("2027-02-07T12:00")).toBe("Sun 12:00 PM");
    expect(formatDayTime("2027-02-07T00:15")).toBe("Sun 12:15 AM");
  });
  it("formats fees", () => {
    expect(formatFee(10000)).toBe("$100");
    expect(formatFee(2550)).toBe("$25.50");
    expect(formatFee(null)).toBeNull();
  });
});
