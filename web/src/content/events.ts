// ELT editorial content: the parts of an event page that don't come from the tournament platform.
// Keyed by event slug (from the backend). Tournament prize tables are keyed by tournament id.
// Staff edit this file; a CMS or admin screen can replace it later without touching the pages.

export type Guest = { name: string; role: string };
export type Hours = { day: string; hours: string };
export type PrizeRow = { place: string; cash: string; extra?: string };
export type ScheduleNote = { day: string; time: string; label: string };

export type EventContent = {
  tagline: string;
  prizing?: string;
  payouts?: string;
  badgesNote?: string;
  hours: Hours[];
  /** Recurring schedule items that aren't platform tournaments (e.g. on-demand pods). */
  scheduleNotes: ScheduleNote[];
  onDemand?: { summary: string; prizes: string[]; podHours: Hours[]; drafts?: string };
  guests: Guest[];
  guestsNote?: string;
  venueNote?: string;
  outfitter?: { name: string; text: string; url?: string };
  info: { title: string; text: string }[];
};

export type TournamentContent = {
  tag?: string;
  rules?: string;
  structure?: string;
  prizes?: PrizeRow[];
};

export const eventContent: Record<string, EventContent> = {
  "philadelphia-2027": {
    tagline: "The premiere Eternal destination event of 2027",
    prizing: "$30,000 guaranteed",
    payouts: "Same day, at the venue",
    badgesNote: "Badges and main event registration are live. Checkout happens securely on TopDeck.gg.",
    hours: [
      { day: "Fri, Feb 5", hours: "9AM – 10PM" },
      { day: "Sat, Feb 6", hours: "9AM – 10PM" },
      { day: "Sun, Feb 7", hours: "9AM – 9PM" },
    ],
    scheduleNotes: [
      { day: "2027-02-05", time: "9:00 AM", label: "On-demand Eternal pods & Nauctis drafts (final pods 7PM)" },
      { day: "2027-02-06", time: "3:00 PM", label: "On-demand pods & drafts (final pods 6PM)" },
      { day: "2027-02-07", time: "9:00 AM", label: "On-demand pods & drafts (final pods 7PM)" },
    ],
    onDemand: {
      summary:
        "Legacy, Premodern, Vintage and Pauper pods fire at 16 players. $25 entry, onsite registration, 4 rounds of Swiss, Casual REL. Proxies and gold-border cards welcome.",
      prizes: ["4–0 wins $60", "3–1 wins $35"],
      podHours: [
        { day: "Fri, Feb 5", hours: "9AM · final pods 7PM" },
        { day: "Sat, Feb 6", hours: "3PM · final pods 6PM" },
        { day: "Sun, Feb 7", hours: "9AM · final pods 7PM" },
      ],
      drafts: "Nauctis: The Sunken Realm drafts on demand · $25 · 1st 4 packs, 2nd 3 packs, 3rd 2 packs",
    },
    guests: [
      { name: 'Justin "IamActuallyLvL1" Gennari', role: "Vintage player · streamer" },
      { name: 'Brian "BoshNRoll" Coval', role: "Eternal Weekend Vintage Champion" },
      { name: "Scott Kirschner", role: "Featured artist" },
      { name: 'Bryant "The EPIC Storm" Cook', role: "The EPIC Storm · Eternal Glory" },
      { name: "Tim Taranto", role: "Artist · Sabermats" },
      { name: "Zac Clark", role: "Eternal Durdles" },
      { name: 'Phil "ForceofPhil" Blechman', role: "Eternal Durdles" },
    ],
    guestsNote: "Live matches, card signings and exclusive alters all weekend. More guests to be announced.",
    venueNote: "298 Thomas Paine Place, Philadelphia, PA 19106. Steps from Independence Hall and the Liberty Bell.",
    outfitter: {
      name: "PropagandaMTG",
      text: "Buy, sell and trade high-end Eternal singles all weekend, or book a pre-event selling appointment.",
      url: "https://www.propagandamtg.com/",
    },
    info: [
      { title: "Amenities", text: "Old City dining, sightseeing and entertainment near the venue" },
      { title: "FAQ", text: "Badges, refunds, payouts and what to bring" },
      { title: "Proxy Policy", text: "Up to 15 proxies in the Vintage Classic, none in Legacy or Premodern" },
    ],
  },
};

const top8 = (first: string, second: string, top4: string, top8cash: string): PrizeRow[] => [
  { place: "1st", cash: first, extra: "Event playmat · custom trophy · ELP pin" },
  { place: "2nd", cash: second, extra: "Event playmat · badge swag · ELP pin" },
  { place: "3rd–4th", cash: top4, extra: "Event playmat · ELP pin" },
  { place: "5th–8th", cash: top8cash, extra: "Badge swag · ELP pin" },
];

export const tournamentContent: Record<string, TournamentContent> = {
  "eternal-liberty-philadelphia-legacy-main-event-10000": {
    tag: "Legacy $10K Main Event",
    structure: "7 rounds Swiss, top 8 single elimination",
    rules: "Competitive REL · no proxies · decklists required",
    prizes: [...top8("$3,500", "$1,500", "$500", "$300"), { place: "9th–16th", cash: "$150" }, { place: "17th–32nd", cash: "$100" }],
  },
  "premodern-main-event-sun": {
    tag: "Premodern $10K Main Event",
    structure: "7 rounds Swiss, top 8 single elimination",
    rules: "Competitive REL · no proxies · decklists required",
    prizes: [...top8("$3,500", "$1,500", "$500", "$300"), { place: "9th–16th", cash: "$150" }, { place: "17th–32nd", cash: "$100" }],
  },
  "vintage-main-sunday": {
    tag: "Vintage $10K Main Event",
    structure: "6 rounds Swiss, top 8 single elimination",
    rules: "Competitive REL · up to 15 proxies",
    prizes: [...top8("$4,000", "$1,500", "$550", "$350"), { place: "9th–16th", cash: "$250", extra: "Entry refunded" }],
  },
};

export const contentForEvent = (slug: string): EventContent | undefined => eventContent[slug];
export const contentForTournament = (id: string): TournamentContent | undefined => tournamentContent[id];
