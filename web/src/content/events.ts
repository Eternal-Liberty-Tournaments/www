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

export type Amenities = {
  title: string;
  intro: string[];
  groups: { title: string; note?: string; items: { name: string; where: string; text: string }[] }[];
  tips: { title: string; text: string }[];
};

export type FaqItem = { question: string; answer: string[]; link?: { label: string; href: string } };
export type FaqGroup = { title: string; items: FaqItem[] };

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
  amenities?: Amenities;
  /** Event FAQ, shown as expandable questions at the end of the event page. */
  faq?: FaqGroup[];
  outfitter?: { name: string; text: string; url?: string };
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
    amenities: {
      title: "Welcome to Old City Philadelphia: your Eternal Liberty weekend guide",
      intro: [
        "Whether you are grabbing a quick bite between Swiss rounds, hunting down an authentic Philly cheesesteak after an event, or bringing family along for Eternal Liberty, everything you see on this list is an easy walk or short transit ride from Hamilton's Hand.",
        "Eternal Liberty and Hamilton's Hand will have plenty of snacks, fresh coffee from our barista bar, and drinks for sale all weekend long.",
      ],
      groups: [
        {
          title: "Quick bites & coffee",
          note: "Under 5 minutes on foot",
          items: [
            { name: "FRIEDA", where: "320 Walnut St — 2-min walk", text: "A cozy, bright European-style café just down the block. Ideal for morning coffee, fresh pastries, omelettes, and hearty brunch plates before rounds start. (Note: No Wi-Fi/laptops in the main dining room—great for unplugging between matches.)" },
            { name: "Olivier Cafe", where: "50 S 3rd St — 4-min walk", text: "Fast-casual spot with touchscreen ordering kiosks for quick, customizable breakfast burritos, paninis, salads, and specialty lattes." },
            { name: "Café Square One", where: "311 Market St — 4-min walk", text: "All-day breakfast sandwiches, wraps, protein bowls, and strong coffee with plenty of vegan and vegetarian options." },
            { name: "3J's Cafe", where: "317 Market St — 4-min walk", text: "Relaxed neighborhood bistro serving generous breakfast tacos, French toast, burgers, and hand-cut fries." },
          ],
        },
        {
          title: "Iconic Philly cheesesteaks",
          items: [
            { name: "Oh Brother Philly", where: "206 Market St — 4-min walk", text: "Known for 100% fresh shaved ribeye on toasted or seeded rolls, Cooper Sharp cheese, and garlic parm fries. Open until 3:00 AM on Friday and Saturday nights for post-event cravings." },
            { name: "Sonny's Famous Steaks", where: "228 Market St — 4-min walk", text: "A classic Old City staple serving traditional ribeye cheesesteaks, burgers, and fresh-cut fries right up the block from the venue." },
            { name: "Campo's Philly Cheesesteaks", where: "214 Market St — 4-min walk", text: "Another beloved Market Street institution offering classic steaks, chicken cheesesteaks, hoagies, and vegan steak options." },
          ],
        },
        {
          title: "Sit-down dinners & late-night hangouts",
          items: [
            { name: "Malooga", where: "134 Chestnut St — 4-min walk", text: "Highly rated Yemeni and Middle Eastern restaurant serving fall-off-the-bone Lamb Haneeth, Chicken Mandi, fresh tandoor bread, and Adani Chai. Great for group dinners (reservations recommended)." },
            { name: "Positano Coast by Aldo Lamberti", where: "212 Walnut St, 2nd Floor — 1-min walk", text: "Literally steps from Hamilton's Hand, offering coastal Italian pastas, fresh seafood, flatbreads, and a lively second-floor bar for happy hour or dinner." },
            { name: "Sassafras", where: "48 S 2nd St — 5-min walk", text: "A warm, wood-paneled historic bar dating back to 1870. Known for classic cocktails, great burgers, and late-night bar food until 2:00 AM." },
            { name: "Khyber Pass Pub", where: "56 S 2nd St — 5-min walk", text: "Beloved Old City gastropub with an extensive craft beer list, Southern-inspired comfort food, po'boys, and vegan options." },
            { name: "Talula's Garden", where: "210 W Washington Square — 10-min walk", text: "Upscale seasonal farm-to-table dining overlooking Washington Square. Ideal if you are looking for a celebratory Sunday night dinner (book reservations well in advance)." },
          ],
        },
        {
          title: "Sightseeing & historic landmarks",
          note: "All within 10 minutes. Old City is America's most historic square mile, making it easy to fit sightseeing into a bye round or a Sunday morning stroll.",
          items: [
            { name: "Independence Hall", where: "520 Chestnut St — 6-min walk", text: "The UNESCO World Heritage Site where both the Declaration of Independence and the U.S. Constitution were debated and signed. Timed tour tickets are available online via Recreation.gov ($1 administrative fee)." },
            { name: "The Liberty Bell Center", where: "526 Market St — 7-min walk", text: "Free admission, no tickets required. View the iconic cracked bell up close with Independence Hall framed through the glass pavilion behind it." },
            { name: "Museum of the American Revolution", where: "101 S 3rd St — 3-min walk", text: "Just around the corner from the venue, featuring immersive galleries, Revolutionary War artifacts, and George Washington's original headquarters tent." },
            { name: "National Constitution Center", where: "525 Arch St — 10-min walk", text: "Interactive museum featuring live theatrical presentations and Signers' Hall, where you can walk among 42 life-size bronze statues of the Founding Fathers." },
            { name: "Betsy Ross House & Elfreth's Alley", where: "239 Arch St & 126 Elfreth's Alley — 8–10 min walk", text: "Tour the 18th-century home of the famous flagmaker, then stroll down Elfreth's Alley—the oldest continuously inhabited residential street in America." },
          ],
        },
        {
          title: "Other Philadelphia attractions",
          note: "10–20 minutes by transit or rideshare. If you have extra time on Friday afternoon or Monday of Presidents' Day Weekend, check out these Philly favorites.",
          items: [
            { name: "Reading Terminal Market", where: "1136 Arch St — 10-min transit / 20-min walk", text: "One of America's oldest and largest indoor public markets, packed with over 80 vendors selling roast pork sandwiches, Pennsylvania Dutch pretzels, baked goods, and global cuisine." },
            { name: "Philadelphia's Magic Gardens", where: "1020 South St — 10-min rideshare / 20-min walk", text: "An immersive, folk-art mosaic labyrinth spanning indoor galleries and a massive outdoor sculpture garden." },
            { name: "Philadelphia Museum of Art & the \"Rocky\" Steps", where: "2600 Benjamin Franklin Pkwy — 15-min rideshare", text: "Run the famous front steps for a skyline photo with the Rocky statue, or explore one of the premier art museums in the country." },
            { name: "Chinatown", where: "10th & Arch St — 10-min transit / 18-min walk", text: "A bustling neighborhood just north of Market Street offering hand-drawn noodles, dim sum, hot pot, Korean BBQ, and late-night bubble tea." },
          ],
        },
        {
          title: "Bringing family or non-players? Right around the corner",
          note: "Whether your partner, kids, or friends are tagging along, Philadelphia has plenty of indoor, winter-friendly attractions just steps or a quick ride from Hamilton's Hand.",
          items: [
            { name: "Museum of Illusions Philadelphia", where: "401 Market St — 6-min walk", text: "A hit with kids, teens, and adults alike. Spend an hour exploring over 50 mind-bending holograms, vortex tunnels, tilted rooms, and interactive optical illusion photo ops. (Timed tickets recommended on weekends.)" },
            { name: "Film Society Bourse", where: "400 Ranstead St (formerly Landmark's Ritz at the Bourse)", text: "First-run independent, international, and art-house films, plus curated repertory screenings and the monthly late-night After Hours." },
            { name: "Independence Blue Cross RiverRink Winterfest", where: "101 S Christopher Columbus Blvd — 7-min walk via Walnut St pedestrian bridge", text: "Philadelphia's seasonal waterfront winter village features an outdoor NHL-sized ice skating rink, cozy warming cabins, fire pits, arcade games, and hot chocolate." },
            { name: "Science History Institute", where: "315 Chestnut St — 3-min walk", text: "A hidden gem right around the corner from Hamilton's Hand with free admission, interactive touch-table exhibits on chemistry and everyday inventions, and weekend family programming." },
            { name: "Benjamin Franklin Museum", where: "317 Chestnut St — 3-min walk", text: "Tucked inside Franklin Court, this interactive underground museum lets kids and adults explore Franklin's inventions, printing press, and diplomatic adventures through hands-on stations." },
            { name: "Fireman's Hall Museum", where: "147 N 2nd St — 9-min walk", text: "A free historic firehouse museum showcasing antique hand-pumped and horse-drawn fire engines, uniforms kids can try on, and interactive fire-safety exhibits." },
            { name: "Museum for Art in Wood", where: "141 N 3rd St — 8-min walk", text: "Free admission (suggested donation) to see imaginative contemporary wood sculptures, plus a Free Family Craft Table on Sunday afternoons from 12:00 PM to 4:00 PM." },
          ],
        },
        {
          title: "High-energy indoor adventures",
          note: "10–15 minutes by transit or rideshare",
          items: [
            { name: "The Franklin Institute", where: "222 N 20th St — 12-min rideshare / 15-min transit", text: "Philly's premier hands-on science museum—famous for its Giant Walk-Through Heart, Fels Planetarium shows, Sir Isaac's Loft physics playground, and sports zone. (Best for ages 5+.)" },
            { name: "Adventure Aquarium", where: "1 Riverside Dr, Camden, NJ — 10-min drive across the Ben Franklin Bridge", text: "Home to the largest collection of sharks in the Northeast, a walk-through Shark Tunnel, Little Blue penguins, and Nile hippos—all completely indoors." },
            { name: "Please Touch Museum", where: "4231 Avenue of the Republic — 15-min rideshare", text: "The ultimate indoor play museum for younger kids (ages 1–8), featuring a full-size historic carousel, water-play tables, a kid-sized supermarket, and imaginative play zones." },
            { name: "Beat The Bomb Philadelphia", where: "1218 Chestnut St — 10-min transit / 20-min walk", text: "A live-action, team-based video game experience where groups work through laser mazes and high-tech puzzle rooms to disarm a \"paint, foam, or slime bomb.\" (Great for families with older kids and teens.)" },
            { name: "Time Mission Philadelphia", where: "1530 Chestnut St — 12-min transit", text: "Over 30 fast-paced physical and mental challenge rooms where groups race the clock together—part escape room, part obstacle course. (Ages 6+.)" },
            { name: "The Universal Sphere at Comcast Center", where: "1800 Arch St — 15-min transit", text: "A free, 15-minute immersive 360-degree dome theater experience inside the Comcast Technology Center lobby. (Reserve free timed passes online in advance.)" },
          ],
        },
        {
          title: "Relaxed shopping, sweets & low-key hangouts",
          items: [
            { name: "Shane Confectionery & The Franklin Fountain", where: "110 & 116 Market St — 5-min walk", text: "Step inside America's oldest continuously operating candy store for house-made chocolates and clear toy candies, then grab old-fashioned sodas or ice cream next door at the 1900s-style soda fountain." },
            { name: "Bourse Food Hall", where: "111 S Independence Mall E — 5-min walk", text: "A spacious, historic indoor atrium right next to the Liberty Bell with casual food stalls, coffee, and plenty of seating to relax out of the February chill." },
          ],
        },
      ],
      tips: [
        { title: "Getting around", text: "Old City is flat, compact, and best explored on foot. For trips to Center City or the Art Museum, hop on the SEPTA Market-Frankford Line (L) at 2nd St & Market St or use rideshare." },
        { title: "February weather", text: "Mid-February in Philadelphia typically sees highs in the low 40s°F and lows in the upper 20s°F—pack a warm coat and layers for walking between hotels, restaurants, and the tournament hall." },
        { title: "Parking", text: "Street parking in Old City is tightly limited. Driving attendees should reserve discounted spaces ahead of time via SpotHero or ParkMobile at nearby garages (such as the Ritz Garage on 2nd St or the Bourse Garage on Ranstead St)." },
      ],
    },
    faq: [
      {
        title: "Attending",
        items: [
          {
            question: "Is Eternal Liberty free to attend?",
            answer: [
              "Of course! Eternal Liberty Tournaments will never charge a door, spectator, or admission fee just to enter one of our events or tournament weekends.",
              "Bring your partner, your kids, or your friends to check out our beautiful Hamilton's Hand event hall and watch you compete in one of our main events at no cost. You only need a badge or event registration if you are competing in scheduled tournaments.",
              "Not playing in the main events? Hamilton's Hand will be open all weekend for retail sales, food & drinks, buying & selling Magic singles, accessories, Pokémon, Yu-Gi-Oh!, Gundam and other TCGs.",
              "You can also stop by our exclusive vendor PropagandaMTG to trade in your singles for high-end Reserved List staples, pick up a few playmats from GoldSaberTooth, and visit Scott Kirschner and the rest of Artist Alley to get your favorite prints and cards signed.",
            ],
          },
          {
            question: "What are the hours?",
            answer: ["Doors and start times for each day are on the event's schedule."],
            link: { label: "Schedule", href: "#schedule" },
          },
        ],
      },
      {
        title: "Venue, location & logistics",
        items: [
          {
            question: "Where is Eternal Liberty taking place?",
            answer: [
              "All events take place at Hamilton's Hand (298 Thomas Paine Place) in historic Old City, Philadelphia, PA - just steps away from Independence Hall, the Liberty Bell, boutique hotels, and dozens of world-class restaurants, cafés, and cocktail bars.",
            ],
            link: { label: "Venue & map", href: "#venue" },
          },
          {
            question: "Where should we stay and park?",
            answer: [
              "We are partnering with two nearby Old City hotels offering discounted group rates within walking distance of Hamilton's Hand, the Wyndham Philadelphia Historic District ($159 + tax/night) and Holiday Inn Express - Penn's Landing ($149 + tax/night), with onsite hotel paid parking and multiple local parking garage options right around the corner. Rooms are limited - book early to lock in your rate!",
            ],
            link: { label: "Travel & hotels", href: "#travel" },
          },
          {
            question: "Will food, drinks, cards, and Magic supplies be available on-site?",
            answer: [
              "Of course! Hamilton's Hand will be stocked all weekend with cold drinks, coffee, snacks, and essential TCG accessories: sleeves, deck boxes, playmats, dice, binders, & more!",
              "Countless local food options are listed in our Amenities guide, and we are hosting multiple food trucks just steps outside for a quick bite between rounds.",
              "Hamilton's Hand features a premium selection of MtG, Pokemon, Yu-Gi-Oh, Gundam and other TCG singles for purchase and trade & our exclusive vendor PropagandaMTG will be on-site all weekend for high-end singles buying & trade-ins.",
            ],
            link: { label: "Amenities guide", href: "#amenities" },
          },
        ],
      },
      {
        title: "Badges & registration",
        items: [
          {
            question: "Do I need a Weekend Badge to play, or can I register for individual events?",
            answer: [
              "Our Weekend Badges offer the best value, guaranteed Main Event spots, and swag. However, single-day pre-registrations are welcome for all Main Events.",
              "These tournaments are expected to reach capacity & there is no onsite registration available for main events. Weekend badges are your earliest and best way to guarantee your seat.",
              "On-Demand side events do not require preregistration. A Weekend Badge provides one free entry or you may register onsite.",
            ],
            link: { label: "Badges & registration", href: "#badges" },
          },
        ],
      },
      {
        title: "Bringing a partner or family",
        items: [
          {
            question: "Want to bring your partner & treat them to an early Valentine's Day weekend in Old City?",
            answer: [
              "Check it off the list a week early - Valentine's Day is February 14th! Bringing your partner (or family) along for an Old City weekend is one of the easiest wins you'll ever topdeck. While you're battling, your partner is steps away from some of Philadelphia's best romantic spots, boutique shops, and cultural gems.",
              "Morning coffee & pastries: start Saturday or Sunday morning together before Round 1 at Old City cafés like Café Ole, Menagerie Coffee, or ICI Macarons & Café — all within a couple blocks of Hamilton's Hand & our host hotels.",
              "Boutique shopping & art galleries: Old City is famous for its cobblestone streets, independent art galleries along 2nd & 3rd Streets, vintage shops, and local boutiques — perfect for a relaxed afternoon stroll.",
              "Catch a matinee at Film Society Bourse: right around the corner at 400 Ranstead St (formerly the Ritz at the Bourse), with five screening rooms showing indie, international, and classic films — and validated parking next door at the Bourse Garage.",
              "Historic Old City & waterfront walks: Independence National Historical Park, Elfreth's Alley (America's oldest residential street), or Spruce Street Harbor / Penn's Landing along the Delaware River.",
              "Lock in a Valentine's dinner reservation early: Old City is packed with date-night restaurants — including Zahav, Amada, Fork, Buddakan, Positano Coast, and Royal Boucherie. Pro tip: book an 8:30 PM or 9:00 PM reservation so you can wrap up your Swiss rounds (or celebrate a Top 8 run!) and walk straight to dinner.",
              "Eternal Magic & Eternal Romance - what could be better?",
            ],
          },
        ],
      },
    ],
    outfitter: {
      name: "PropagandaMTG",
      text: "Buy, sell and trade high-end Eternal singles all weekend, or book a pre-event selling appointment.",
      url: "https://www.propagandamtg.com/",
    },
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
