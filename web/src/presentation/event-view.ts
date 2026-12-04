// Pure presentation helpers that turn domain data into what the pages show. Unit-tested.
import type { Tournament, TournamentStatus } from "@/domain/models";
import type { AnnouncedMainEvent, ScheduleNote } from "@/content/events";
import { formatDayTime } from "./format";

const weekdayLong = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const monthShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type ScheduleItem = {
  time: string;
  label: string;
  /** Set when the platform knows this tournament: links to its page on our site. */
  tournamentId?: string;
  /** Main events: where to register. */
  registerUrl?: string;
  detail?: string;
  isMainEvent?: boolean;
  sortKey: string;
};
export type ScheduleDay = { date: string; title: string; items: ScheduleItem[] };

/** "2027-02-06" -> "Saturday, Feb 6" (venue-local date, no time zone math). */
export function formatDayTitle(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${weekdayLong[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${monthShort[m - 1]} ${d}`;
}

const timeOf = (localIso: string) => formatDayTime(localIso).split(" ").slice(1).join(" "); // "10:30 AM"

/** Converts "9:00 AM" to minutes so notes and tournaments sort together. */
function minutes(time12: string): number {
  const [hm, ampm] = time12.split(" ");
  const [h, m] = hm.split(":").map(Number);
  return ((h % 12) + (ampm === "PM" ? 12 : 0)) * 60 + m;
}

const registerUrlFor = (tournamentId: string) => `https://topdeck.gg/event/${tournamentId}`;

/**
 * Day-by-day schedule: platform tournaments, ELT-announced main events the platform doesn't list yet, and editorial
 * notes (e.g. on-demand pods), sorted by time.
 */
export function buildSchedule(tournaments: Tournament[], notes: ScheduleNote[], announced: AnnouncedMainEvent[] = []): ScheduleDay[] {
  const byDay = new Map<string, ScheduleItem[]>();
  const add = (date: string, item: ScheduleItem) => byDay.set(date, [...(byDay.get(date) ?? []), item]);

  const key = (time: string) => String(minutes(time)).padStart(4, "0");
  for (const t of tournaments) {
    const time = timeOf(t.startsAt);
    const info = announced.find((a) => a.tournamentId === t.id);
    add(t.startsAt.slice(0, 10), {
      time, label: t.name, tournamentId: t.id, isMainEvent: t.isMainEvent, detail: info?.summary,
      registerUrl: t.isMainEvent ? (info?.registerUrl ?? registerUrlFor(t.id)) : undefined, sortKey: key(time),
    });
  }
  for (const a of announced) {
    if (tournaments.some((t) => t.id === a.tournamentId)) continue;
    add(a.day, { time: a.time, label: a.name, isMainEvent: true, detail: a.summary, registerUrl: a.registerUrl, sortKey: key(a.time) });
  }
  for (const n of notes) add(n.day, { time: n.time, label: n.label, sortKey: key(n.time) });

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({ date, title: formatDayTitle(date), items: items.sort((a, b) => a.sortKey.localeCompare(b.sortKey)) }));
}

export function registrationLabel(t: Tournament): { text: string; percent: number | null } {
  if (t.registeredCount == null) return { text: "Registration open online", percent: null };
  if (t.playerCap == null) return { text: `${t.registeredCount} registered`, percent: null };
  return {
    text: `${t.registeredCount} / ${t.playerCap} registered`,
    percent: Math.min(100, Math.round((t.registeredCount / t.playerCap) * 100)),
  };
}

export const statusLabel: Record<TournamentStatus, string> = {
  NotStarted: "Registration open",
  CheckIn: "Check-in open",
  InProgress: "In progress",
  Finished: "Finished",
};

export type ActionState = "available" | "notYet" | "live" | "done" | "closed";
export type TournamentAction = { label: string; how: string; state: ActionState };

/** What a player can do right now, based on the tournament's live status from the platform. */
export function availableActions(status: TournamentStatus): TournamentAction[] {
  const before = status === "NotStarted" || status === "CheckIn";
  const live = status === "InProgress";
  const done = status === "Finished";
  const pick = (b: ActionState, l: ActionState, d: ActionState): ActionState => (before ? b : live ? l : d);
  return [
    { label: "Register", how: "Online", state: pick("available", "closed", "closed") },
    { label: "Submit decklist", how: "Online", state: pick("available", "done", "done") },
    { label: "Check in", how: "Opens online before round 1", state: status === "CheckIn" ? "available" : pick("notYet", "done", "done") },
    { label: "Find my table", how: "Pairings go live each round", state: pick("notYet", "live", "closed") },
    { label: "Round clock", how: "Live during rounds", state: pick("notYet", "live", "closed") },
    { label: "Report match result", how: "Online", state: pick("notYet", "available", "closed") },
    { label: "Standings", how: "Updated after every round", state: pick("notYet", "live", "done") },
    { label: "Drop from event", how: "Online", state: pick("available", "available", "closed") },
    { label: "Top 8 decklists", how: "Posted when the event ends", state: done ? "available" : "notYet" },
  ];
}

/** Main events to show for registration: live platform data when available, otherwise what ELT announced. */
export type MainEventCard = {
  key: string;
  name: string;
  format: string;
  when: string;
  fee: string | null;
  cap: number | null;
  summary: string | null;
  registerUrl: string;
  tournamentId: string | null;
  registeredCount: number | null;
  sortKey: string;
};

export function mainEventCards(tournaments: Tournament[], announced: AnnouncedMainEvent[], formatFee: (cents: number | null) => string | null): MainEventCard[] {
  const live: MainEventCard[] = tournaments.filter((t) => t.isMainEvent).map((t) => {
    const info = announced.find((a) => a.tournamentId === t.id);
    return {
      key: t.id, name: t.name, format: t.format, when: `${formatDayTitle(t.startsAt.slice(0, 10))} · ${timeOf(t.startsAt)}`,
      fee: formatFee(t.entryFeeCents) ?? info?.fee ?? null, cap: t.playerCap ?? info?.cap ?? null, summary: info?.summary ?? null,
      registerUrl: info?.registerUrl ?? registerUrlFor(t.id), tournamentId: t.id, registeredCount: t.registeredCount,
      sortKey: `${t.startsAt.slice(0, 10)} ${String(minutes(timeOf(t.startsAt))).padStart(4, "0")}`,
    };
  });
  const pending: MainEventCard[] = announced.filter((a) => !tournaments.some((t) => t.id === a.tournamentId)).map((a) => ({
    key: a.tournamentId, name: a.name, format: a.format, when: `${formatDayTitle(a.day)} · ${a.time}`, fee: a.fee, cap: a.cap ?? null,
    summary: a.summary, registerUrl: a.registerUrl, tournamentId: null, registeredCount: null,
    sortKey: `${a.day} ${String(minutes(a.time)).padStart(4, "0")}`,
  }));
  return [...live, ...pending].sort((x, y) => x.sortKey.localeCompare(y.sortKey));
}
