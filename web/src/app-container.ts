// Composition root: the only file that picks concrete implementations.
// Server components import use cases from here; client view-models get their sources from here.
import { BrowserSessionStore } from "@/data/browser-session-store";
import { HttpAccountRepository } from "@/data/http-account-repository";
import { HttpEventRepository } from "@/data/http-event-repository";
import { HttpNoteRepository } from "@/data/http-note-repository";
import { SseLiveUpdateSource } from "@/data/sse-live-update-source";
import { makeGetEventDetail, makeGetEventsOverview } from "@/domain/usecases";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.eternal-liberty.com";

const eventRepository = new HttpEventRepository(API_URL);

/** Today's date at the venue (events are in Eastern time), as an ISO date string. */
const todayInEastern = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

export const getEventsOverview = makeGetEventsOverview(eventRepository, todayInEastern);
export const getEventDetail = makeGetEventDetail(eventRepository);

export const noteRepository = new HttpNoteRepository(API_URL);
export const liveUpdateSource = new SseLiveUpdateSource(API_URL);

export const accountRepository = new HttpAccountRepository(API_URL);
export const sessionStore = new BrowserSessionStore();
