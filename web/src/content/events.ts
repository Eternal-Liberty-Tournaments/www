// ELT editorial content: the parts of an event page that don't come from the tournament platform.
// Keyed by event slug (from the backend). Tournament prize tables are keyed by tournament id.
// Staff edit this file; a CMS or admin screen can replace it later without touching the pages.

export type Guest = { name: string; role: string };
export type Hours = { day: string; hours: string };
export type PrizeRow = { place: string; cash: string; extra?: string };
export type ScheduleNote = { day: string; time: string; label: string };

export type Badge = { name: string; price: string; limit?: string; entries: string; perks: string[]; url: string; value?: string };
export type ProxyPolicy = { title: string; subtitle?: string; headline: string; paragraphs: string[] };

export type EventContent = {
  tagline: string;
  prizing?: string;
  payouts?: string;
  badgesNote?: string;
  /** Registration rules shown under the badges (e.g. pre-registration required). */
  registrationNotes?: string[];
  badges?: Badge[];
  proxyPolicy?: ProxyPolicy;
  hours: Hours[];
  /** Recurring schedule items that aren't platform tournaments (e.g. on-demand pods). */
  scheduleNotes: ScheduleNote[];
  onDemand?: { summary: string; prizes: string[]; podHours: Hours[]; drafts?: string };
  guests: Guest[];
  guestsNote?: string;
  venueNote?: string;
  outfitter?: { name: string; text: string; url?: string };
  info: { title: string; text: string; href?: string }[];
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
    badgesNote: "Badges and main event registration are on sale now. Every weekend badge includes 2 main event entries, 2 side event entries, exclusive Eternal Liberty swag & more.",
    registrationNotes: [
      "Due to strict caps on play space, main event pre-registration is required. No on-site main event registration is available.",
      "On-demand side events are open for on-site registration all weekend.",
    ],
    badges: [
      {
        name: "George Washington Badge",
        price: "$235",
        limit: "Limit 50",
        entries: "Saturday Legacy $10K Main + Sunday Premodern $10K Main",
        perks: ["Entry to the Legacy & Premodern main events", "2 side event entries", "Eternal Liberty event swag"],
        value: "Over $250 in value",
        url: "https://topdeck.gg/event/weekend-badges",
      },
      {
        name: "Alexander Hamilton VIP Badge",
        price: "$375",
        limit: "Limit 10",
        entries: "Saturday Legacy $10K Main + Sunday Vintage $10K Main",
        perks: [
          "Entry to the Legacy & Vintage main events",
          "2 side event entries",
          "Exclusive Eternal Liberty playmat by GoldSaberTooth",
          "Eternal Liberty Philadelphia pin",
          "Eternal Liberty event swag",
          "Weekend VIP lounge access",
        ],
        value: "Over $400 in value",
        url: "https://topdeck.gg/event/weekend-badges",
      },
    ],
    proxyPolicy: {
      title: "Vintage Main Event Proxy Policy",
      subtitle: "NYSE regulations | Shoutout Nick!",
      headline: "Up to 15 proxies are legal for this event.",
      paragraphs: [
        "The guidelines on proxies are as follows: A proxy is a legal Magic: the Gathering card that has had certain information either blanked out or has had certain information blacked out (with black Sharpie marker).",
        "Please strongly consider using MDFC helper cards as your proxies as they are among the best options available.",
        "All information of the proxied card must be recorded, and easily legible. For example, a Mox Sapphire would need to reflect its mana cost (zero), card type (artifact), and text (tap to add one blue mana to your mana pool).",
        "Black Sharpie marker is excellent for this. Pen markings/drawings are not acceptable and will not be allowed.",
        "It should always be clear, to you, your opponent, and the judge staff, what your proxies are. Using 15 copies of the same card for proxies will not be accepted, as it will create confusion.",
        "If you needed to proxy a playset of Moxen, proxying a Mox on a land of its corresponding type would be a great idea. International Edition and Collector's Edition cards are wonderful proxies, and are acceptable for this event. Printouts, either those that have been glued to Magic cards, or those that are inserted into sleeves, are marked cards, and will not be legal proxies for this event. The thickness of the card has been altered, and this will make the card marked for all intents and purposes.",
        "Fake Magic cards of any kind will not be legal proxies for this event. Vintage is an exceptionally expensive format, and the purpose of a proxy is to lower the barrier of entry a little bit, so that players who are passionate about the format are able to play in an event that they would otherwise not have been able to play in.",
        "Proxies should not be used as a form of gamesmanship to try and confuse opponents, and gain an advantage in the game itself.",
        "If you have questions about your proxies, please arrive early enough to speak with a member of the judge staff.",
        "Our Head Judge will make determination on the legality of a proxy and their decision is final.",
      ],
    },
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
      prizes: ["4–0 wins $75", "3–1 wins $25", "No prizes below 7 match points"],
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
      { title: "Proxy Policy", text: "Up to 15 proxies in the Vintage Classic, none in Legacy or Premodern", href: "#proxy" },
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
