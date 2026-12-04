// Composition root: the only file that picks concrete implementations.
// Server components import use cases from here; client components get the live source from here.
import { HttpEventRepository } from "@/data/http-event-repository";
import { SseLiveUpdateSource } from "@/data/sse-live-update-source";
import { makeGetEventDetail, makeGetEventsOverview } from "@/domain/usecases";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.eternal-liberty.com";

const eventRepository = new HttpEventRepository(API_URL);

/** Today's date at the venue (events are in Eastern time), as an ISO date string. */
const todayInEastern = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

export const getEventsOverview = makeGetEventsOverview(eventRepository, todayInEastern);
export const getEventDetail = makeGetEventDetail(eventRepository);

export const liveUpdateSource = new SseLiveUpdateSource(API_URL);
