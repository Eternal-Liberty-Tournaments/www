import type { LiveUpdateSource } from "@/domain/repositories";
import type { LiveUpdateDto } from "./contract";
import { toLiveUpdate } from "./mappers";

/** LiveUpdateSource over Server-Sent Events. EventSource reconnects on its own after drops. */
export class SseLiveUpdateSource implements LiveUpdateSource {
  constructor(private readonly baseUrl: string) {}

  subscribe(tournamentId: string, handlers: Parameters<LiveUpdateSource["subscribe"]>[1]) {
    const es = new EventSource(`${this.baseUrl.replace(/\/$/, "")}/live/${encodeURIComponent(tournamentId)}`);
    es.onopen = handlers.onOpen;
    es.onerror = handlers.onError;
    es.addEventListener("update", (e) => {
      try {
        handlers.onUpdate(toLiveUpdate(JSON.parse((e as MessageEvent<string>).data) as LiveUpdateDto));
      } catch {
        // Unknown/malformed message from a newer server: ignore rather than crash the page.
      }
    });
    return () => es.close();
  }
}
