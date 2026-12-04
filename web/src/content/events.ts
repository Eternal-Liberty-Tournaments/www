// ELT editorial content: the parts of an event page that don't come from the tournament platform.
// Keyed by event slug (from the backend). Tournament prize tables are keyed by tournament id.
// Staff edit this file; a CMS or admin screen can replace it later without touching the pages.

export type Guest = { name: string; role: string; /** Path under /public, square. */ photo?: string; bio?: string };

/** A main event as ELT announces it, shown before (or alongside) the live tournament data. */
export type AnnouncedMainEvent = {
  tournamentId: string;
  name: string;
  format: string;
  /** Venue-local ISO date and 12h time: "2027-02-06", "10:30 AM" */
  day: string;
  time: string;
  fee: string;
  cap?: number;
  summary: string;
  registerUrl: string;
};
export type Hours = { day: string; hours: string };
export type PrizeRow = { place: string; cash: string; extra?: string };
export type ScheduleNote = { day: string; time: string; label: string };

export type Badge = { name: string; price: string; limit?: string; entries: string; perks: string[]; url: string; value?: string };

export type VenueInfo = {
  name: string;
  addressLines: string[];
  /** For the map and directions links. */
  lat: number;
  lon: number;
  about: string[];
  phone?: string;
  email?: string;
};

export type TravelInfo = {
  hotel?: {
    name: string;
    address: string;
    rate: string;
    dates: string;
    walk: string;
    groupCode: string;
    bookingUrl: string;
    perks: string;
    parking: string;
    phone: string;
  };
  /** "Getting here" blocks, e.g. Subway, Driving & parking, From the airport. */
  routes: { title: string; lines: string[] }[];
};

export type EventContent = {
  tagline: string;
  prizing?: string;
  payouts?: string;
  badgesNote?: string;
  /** Registration rules shown under the badges (e.g. pre-registration required). */
  registrationNotes?: string[];
  badges?: Badge[];
  hours: Hours[];
  /** Recurring schedule items that aren't platform tournaments (e.g. on-demand pods). */
  scheduleNotes: ScheduleNote[];
  mainEvents?: AnnouncedMainEvent[];
  onDemand?: { summary: string; prizes: string[]; podHours: Hours[]; drafts?: string };
  guests: Guest[];
  guestsNote?: string;
  venueNote?: string;
  venue?: VenueInfo;
  travel?: TravelInfo;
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
    hours: [
      { day: "Fri, Feb 5", hours: "9AM – 10PM" },
      { day: "Sat, Feb 6", hours: "9AM – 10PM" },
      { day: "Sun, Feb 7", hours: "9AM – 9PM" },
    ],
    mainEvents: [
      {
        tournamentId: "eternal-liberty-philadelphia-legacy-main-event-10000",
        name: "The Philadelphia Legacy Championship",
        format: "Legacy",
        day: "2027-02-06",
        time: "10:30 AM",
        fee: "$100",
        cap: 128,
        summary: "Legacy $10K main event · 7 rounds of Swiss, top 8 · no proxies · decklists required",
        registerUrl: "https://topdeck.gg/event/eternal-liberty-philadelphia-legacy-main-event-10000",
      },
      {
        tournamentId: "premodern-main-event-sun",
        name: "Old City Premodern Open",
        format: "Premodern",
        day: "2027-02-07",
        time: "9:30 AM",
        fee: "$100",
        cap: 128,
        summary: "Premodern $10K main event · 7 rounds of Swiss, top 8 · no proxies · decklists required",
        registerUrl: "https://topdeck.gg/event/premodern-main-event-sun",
      },
      {
        tournamentId: "vintage-main-sunday",
        name: "The Independence Vintage Classic",
        format: "Vintage",
        day: "2027-02-07",
        time: "10:30 AM",
        fee: "$250",
        cap: 64,
        summary: "Vintage $10K main event · 6 rounds of Swiss, top 8 · up to 15 proxies",
        registerUrl: "https://topdeck.gg/event/vintage-main-sunday",
      },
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
      {
        name: 'Justin "IamActuallyLvL1" Gennari',
        role: "Vintage player · streamer",
        photo: "/images/guests/justin-gennari.jpg",
        bio: "Vintage player and streamer, joining us for live matches all weekend.",
      },
      {
        name: 'Brian "BoshNRoll" Coval',
        role: "Eternal Glory · BoshNRoll",
        photo: "/images/guests/brian-coval.jpg",
        bio: "Eternal Glory podcast and the BoshNRoll channel, on the floor filming feature matches and battling in Swiss.",
      },
      {
        name: "Scott Kirschner",
        role: "Magic: The Gathering artist",
        photo: "/images/guests/scott-kirschner.jpg",
        bio: "Magic: The Gathering artist. Stop by for card signings and alters.",
      },
      {
        name: 'Bryant "The EPIC Storm" Cook',
        role: "Eternal Glory · The EPIC Storm",
        photo: "/images/guests/bryant-cook.jpg",
        bio: "Eternal Glory podcast and The EPIC Storm, here for feature matches and Swiss rounds.",
      },
      {
        name: "Tim Taranto",
        role: "Sabermats custom playmats & tokens",
        photo: "/images/guests/tim-taranto.jpg",
        bio: "Artist behind Sabermats custom playmats and tokens, showcasing his work all weekend.",
      },
      {
        name: "Zac Clark",
        role: "Eternal Durdles Network",
        photo: "/images/guests/zac-clark.jpg",
        bio: "Eternal Durdles Network, covering the weekend's Eternal action.",
      },
      {
        name: 'Phil "ForceofPhil" Blechman',
        role: "Eternal Durdles Network",
        photo: "/images/guests/phil-blechman.jpg",
        bio: "Eternal Durdles Network, covering the weekend's Eternal action.",
      },
    ],
    guestsNote: "Live matches, card signings and exclusive alters all weekend. More guests to be announced.",
    venueNote: "298 Thomas Paine Place, Philadelphia, PA 19106. Steps from Independence Hall and the Liberty Bell.",
    venue: {
      name: "Hamilton's Hand",
      addressLines: ["298 Thomas Paine Place", "Philadelphia, PA 19106"],
      lat: 39.946527,
      lon: -75.146319,
      about: [
        "Hamilton's Hand is our host venue and co-presenter for the weekend, tucked into historic Old City just steps from Independence Hall and the Liberty Bell.",
        "It's the kind of room ELT looks for instead of an expo hall: comfortable seating, good light, and a neighborhood full of places to eat and unwind between rounds. Competitive Eternal championships, featured artists and premier vendors all share one roof.",
      ],
      phone: "(267) 838-5872",
      email: "katerina@hamiltonshand.com",
    },
    travel: {
      hotel: {
        name: "Holiday Inn Express Philadelphia – Penn's Landing",
        address: "100 N. Christopher Columbus Blvd., Philadelphia, PA 19106",
        rate: "$149/night + tax",
        dates: "February 5–8, 2027 · check-in 3:00 PM, check-out 11:00 AM",
        walk: "About a 12-minute walk to the venue",
        groupCode: "ETERNAL LIBERTY TOUR",
        bookingUrl:
          "https://www.ihg.com/redirect?path=rates&brandCode=EX&localeCode=en&regionCode=1&hotelCode=PHLPL&checkInDate=04&checkInMonthYear=012027&checkOutDate=07&checkOutMonthYear=012027&_PMID=99801505&GPC=ELM&cn=no&adjustMonth=false&showApp=true&monthIndex=00",
        perks: "Express Start hot breakfast, free Wi-Fi, 24-hour coffee and tea, fitness center, river or skyline views. Room block expanded to 30 due to demand; first come, first served.",
        parking: "On-site lot $39/day with in/out privileges (limited; Old City garages nearby).",
        phone: "(215) 627-7900",
      },
      routes: [
        { title: "Subway", lines: ["2nd Street Station (SEPTA Market-Frankford Line / L), then a 6-minute walk south down 2nd St to Walnut St."] },
        {
          title: "Driving & parking",
          lines: [
            "From I-95: Exit 22 (Central Philadelphia / I-676 / Callowhill St), follow signs for Old City / 2nd St or 4th St south toward Market St.",
            "From the Ben Franklin Bridge: stay left after the toll plaza for 6th St South / Historic District, then turn left onto Chestnut St or Spruce St and head east toward 2nd St.",
            "Garages (book ahead on SpotHero or ParkMobile): AutoPark at Olde City (125 S 2nd St), Ritz Garage (214 S 2nd St), Bourse Parking Garage (44 S 4th St).",
          ],
        },
        {
          title: "From the airport (PHL)",
          lines: [
            "SEPTA, ~35–40 min, ~$12: Airport Line to 30th Street or Jefferson Station, then the eastbound Market-Frankford Line (L) to 2nd Street Station and walk 3 blocks south.",
            "Taxi or rideshare, ~18–25 min, $35–$50: set your destination to 298 Thomas Paine Place.",
          ],
        },
        {
          title: "By rail",
          lines: [
            "Amtrak to 30th Street Station: free transfer on SEPTA Regional Rail to Jefferson Station, or the eastbound Market-Frankford Line (L) to 2nd Street Station. SEPTA buses 9 or 21 run east to 2nd & Walnut ($2.90).",
            "From South Jersey: PATCO to 8th & Market, then walk 12 minutes east or ride the L one stop to 2nd Street.",
          ],
        },
      ],
    },
    outfitter: {
      name: "PropagandaMTG",
      text: "Buy, sell and trade high-end Eternal singles all weekend, or book a pre-event selling appointment.",
      url: "https://www.propagandamtg.com/",
    },
    info: [
      { title: "Amenities", text: "Old City dining, sightseeing and entertainment near the venue" },
      { title: "FAQ", text: "Badges, refunds, payouts and what to bring" },
      { title: "Proxy Policy", text: "Up to 15 proxies in the Vintage Classic, none in Legacy or Premodern", href: "/proxy-policy/" },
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
