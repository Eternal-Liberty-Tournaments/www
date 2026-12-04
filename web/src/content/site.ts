// Organization-wide content (not tied to one event): contact details, social links, About and legal copy.
// Staff edit this file; it mirrors eternal-liberty.com.

export const organization = {
  name: "Eternal Liberty Tournaments",
  legalName: "Eternal Liberty Tournaments LLC",
  email: "tyler@eternal-liberty.com",
  phone: "(267) 341-8655",
  phoneHref: "tel:+12673418655",
  city: "Philadelphia, Pennsylvania",
};

export type SocialKind = "instagram" | "tiktok" | "discord" | "email";
export type SocialLink = { kind: SocialKind; label: string; href: string };

export const socialLinks: SocialLink[] = [
  { kind: "instagram", label: "Instagram", href: "https://www.instagram.com/EternalLibertyMTG" },
  { kind: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@EternalLibertyMTG" },
  { kind: "discord", label: "Discord", href: "https://discord.gg/2eXtudQFP" },
  { kind: "email", label: "Email", href: "mailto:allie@eternal-liberty.com" },
];

export const about = {
  heading: "Elevated Competition for Eternal Magic & Card Game Communities",
  intro: [
    "Based in Philadelphia, Pennsylvania, Eternal Liberty Tournaments is a premier event organizer dedicated to producing high-end competitive Magic: The Gathering and tabletop card game events across the United States. Founded by Tyler Kmiec, a longtime Magic player (whom you've likely defeated in many a Game 3) and passionate advocate for Eternal formats, ELT was built to give dedicated communities the elevated tournament experience their formats deserve.",
    "We believe classic competitive formats like Legacy, Vintage, and Premodern thrive best outside of sterile convention halls tucked away in empty business districts with nowhere good to eat or unwind after you hit the 1–4 wall and make that regrettable vendor purchase. Every event we produce is intentionally designed to pair high-stakes, professionally run competition with hand-picked venues, staff, welcoming hospitality, and an authentic community atmosphere.",
  ],
  pillars: [
    {
      title: "High-End Competitive Events",
      text: "From flagship $5 & $10K main events to endless side event opportunities to jam your favorite decks, our schedules are engineered by players for players - featuring guaranteed, instant prize support, professional judging, and seamless operations.",
    },
    {
      title: "Curated, Boutique Venues",
      text: "Rather than oversized, impersonal expo centers, we partner with standout local spaces that offer comfortable seating, great lighting, walkable hotel blocks, and immediate access to top neighborhood dining and amenities.",
    },
    {
      title: "Partners, Creators & Vendors",
      text: "We bring together top-tier competitors, respected content creators, and trusted high-end vendors under one roof to make every tournament weekend memorable.",
    },
    {
      title: "The Artists You Know & Love",
      text: "Eternal Liberty Tournaments partners with celebrated Magic: The Gathering artists and custom playmat creators to elevate every weekend beyond the pairings board. From live card signings and custom alters to official event-exclusive playmats, our featured artist roster reflects the same commitment to craft and excellence as our tournaments.",
    },
  ],
  partnerPitch: [
    "Building the ultimate Gathering takes a library of Legends. Eternal Liberty Tournaments is always looking to partner with premier vendors, artists, organizers, promoters, and players.",
    "Ready to untap your potential with ELT? Connect with us & we'll reach out soon!",
  ],
  partnerContact: "For sponsorships, vendor partnerships, or custom tournament hosting by Eternal Liberty, contact us:",
};

export const wotcDisclaimer =
  "Eternal Liberty Tournaments is an independent event organizer and is not affiliated with, endorsed, sponsored, or specifically approved by Wizards of the Coast LLC. Magic: The Gathering is a trademark of Wizards of the Coast LLC.";

export type LegalSection = { title: string; paragraphs?: string[]; bullets?: string[]; contact?: string[] };
export type LegalDocument = { title: string; subtitle: string; sections: LegalSection[] };

// Copied from eternal-liberty.com/legal-notice-privacy-policy (effective November 29, 2026).
export const legalNotice: LegalDocument = {
  title: "Legal Notice & Terms of Use",
  subtitle: "Eternal Liberty Tournaments LLC (d/b/a Eternal Liberty Tyrants) • Effective Date: November 29, 2026",
  sections: [
    {
      title: "1. Company & Website Ownership",
      paragraphs: [
        "This website (www.eternal-liberty.com and www.eternalliberty.com) is owned and operated by Eternal Liberty Tournaments LLC, a Pennsylvania limited liability company operating under the brand name Eternal Liberty Tyrants. All inquiries regarding this website, tournament operations, sponsorships, or legal notices may be directed to:",
      ],
      contact: [
        "Eternal Liberty Tournaments LLC • Attn: Tyler Kmiec, Managing Member",
        "Philadelphia, Pennsylvania • Email: tyler@eternal-liberty.com • Telephone: (267) 341-8655",
      ],
    },
    {
      title: "2. Acceptance of Terms",
      paragraphs: [
        "By accessing or browsing www.eternal-liberty.com, registering for a badge or tournament seat, or submitting an inquiry form, you agree to comply with and be bound by this Legal Notice and our Privacy Policy. If you do not agree with these terms, please discontinue use of the website.",
      ],
    },
    {
      title: "3. Intellectual Property & Third-Party Trademarks",
      paragraphs: [
        "All original logos, crests, event names, schedules, graphics, and written content published on this website are the property of Eternal Liberty Tournaments LLC and may not be reproduced or used commercially without prior written permission.",
        "Independent Event Disclaimer: Magic: The Gathering, card names, mana symbols, and related game marks are trademarks of Wizards of the Coast LLC, a subsidiary of Hasbro, Inc. Eternal Liberty Tournaments LLC is an independent tournament organizer and is not affiliated with, endorsed, or sponsored by Wizards of the Coast LLC.",
      ],
    },
    {
      title: "4. Event Registrations, Badges, Schedules & Prizes",
      paragraphs: [
        "Tournament badge purchases, seat registrations, and decklist submissions are processed through our authorized ticketing and pairing partners (such as TopDeck.gg and Stripe) and are subject to their respective terms of service and our posted event refund/transfer policies. Advertised guaranteed prize pools are paid out in accordance with official tournament rules and applicable tax reporting requirements (including IRS Form W-9 verification for payouts meeting federal reporting thresholds). While we strive to keep all website schedules, hotel block links, and guest lineups accurate, Eternal Liberty Tournaments LLC reserves the right to adjust start times, round structures, or event logistics if required by venue or operational circumstances.",
      ],
    },
    {
      title: "5. Third-Party Links & Partner Services",
      paragraphs: [
        "This website contains links to external third-party websites, including TopDeck.gg, partner hotels, host venues (such as Hamilton's Hand), exclusive vendors and artists (such as GoldSaberTooth and Propaganda MTG), and content creators (such as Eternal Durdles). Eternal Liberty Tournaments LLC does not control and is not responsible for the content, availability, or privacy practices of external websites.",
      ],
    },
    {
      title: "6. Limitation of Liability & Governing Law",
      paragraphs: [
        "This website and its content are provided on an as-is and as-available basis without warranties of any kind, express or implied. To the fullest extent permitted by law, Eternal Liberty Tournaments LLC shall not be liable for any indirect, incidental, or consequential damages arising from your access to or use of this website. This Legal Notice and any disputes arising out of your use of this website are governed by the laws of the Commonwealth of Pennsylvania.",
      ],
    },
  ],
};

// NOTE for staff: sections 2, 4, 5 and 6 still describe the old WordPress hosting (IONOS, SiteAnalytics).
// Review them before this site replaces www.eternal-liberty.com.
export const privacyPolicy: LegalDocument = {
  title: "Privacy Policy",
  subtitle: "Eternal Liberty Tournaments LLC • Effective Date: November 29, 2026",
  sections: [
    {
      title: "1. Our Commitment to Your Privacy",
      paragraphs: [
        "Eternal Liberty Tournaments LLC respects your privacy. We do not sell, rent, trade, or monetize your personal information to third parties, data brokers, or advertisers under any circumstances. We collect only the minimal information necessary to operate our website, respond to your questions, and run smooth, well-organized Magic: The Gathering tournaments.",
      ],
    },
    {
      title: "2. Information We Collect",
      paragraphs: ["We may collect limited information in the following ways:"],
      bullets: [
        "Information You Voluntarily Provide: Name, email address, Discord username, phone number, city/state, or format preferences when you contact us, join our mailing or Discord list, complete a player survey, or register for an event badge.",
        "Tournament & Payment Processing Data: When you purchase a badge or register for an event via TopDeck.gg or Stripe, payment card details are processed directly and securely by those PCI-compliant payment processors. Eternal Liberty Tournaments LLC never stores your full credit card number on our website servers.",
        "Basic Technical & Hosting Logs: Our web hosting provider (IONOS) automatically records standard, non-invasive server connection data (such as anonymized IP address, browser type, device type, referring page, and timestamp) solely to keep the site secure, prevent spam or abuse, and ensure fast page loading across desktop and mobile networks.",
      ],
    },
    {
      title: "3. How We Use Your Information",
      paragraphs: ["Any information we collect is used strictly to:"],
      bullets: [
        "Process and verify tournament registrations, badge tiers, decklists, and prize payouts;",
        "Send essential event updates, schedule reminders, or answers to your direct inquiries;",
        "Improve website performance and plan future tournament formats and feeder locations based on voluntary community feedback;",
        "Comply with applicable federal, state, and local tax and legal obligations.",
      ],
    },
    {
      title: "4. Cookies & Analytics",
      paragraphs: [
        "Our website uses only essential technical functionality and privacy-friendly, cookieless server analytics (IONOS SiteAnalytics) to measure basic site traffic and performance. We do not use invasive cross-site behavioral advertising trackers. You can adjust or clear cookies at any time through your web browser settings.",
      ],
    },
    {
      title: "5. Third-Party Service Providers",
      paragraphs: [
        "We share information only with trusted operational platforms required to deliver our events—specifically our web host (IONOS), tournament software (TopDeck.gg), payment processors (Stripe and PayPal), and Google Workspace for internal business communications. These providers process data solely on our behalf to fulfill your registration or inquiry.",
      ],
    },
    {
      title: "6. Data Security & Retention",
      paragraphs: [
        "We protect our website with HTTPS/SSL encryption and restrict access to tournament registration and business records to authorized Eternal Liberty Tournaments LLC leadership. Server analytics logs are automatically purged by our host on a rolling 8-week schedule, and registration records are retained only as long as needed for event administration and tax compliance.",
      ],
    },
    {
      title: "7. Children's Privacy",
      paragraphs: [
        "Our website is intended for general audiences and tournament participants. While families and minors are welcome to attend our free-admission events with a parent or guardian, we do not knowingly collect personal data online from children under 13 without parental consent.",
      ],
    },
    {
      title: "8. Your Privacy Choices & Contact Information",
      paragraphs: [
        "You may request to view, update, or delete any personal contact information you have submitted, or opt out of future event announcements at any time, by contacting us directly:",
      ],
      contact: [
        "Eternal Liberty Tournaments LLC • Philadelphia, Pennsylvania",
        "Email: tyler@eternal-liberty.com • Telephone: (267) 341-8655",
      ],
    },
  ],
};

export type FormatProxyRule = { format: string; rule: string; details?: string[] };
export type ProxyPolicy = { title: string; subtitle?: string; intro: string[]; guidelines: string[]; formats: FormatProxyRule[]; finalWord: string };

// From eternal-liberty.com/proxy-policy, reorganized: general context, the guidelines for any proxy, then each format's rule.
export const proxyPolicy: ProxyPolicy = {
  title: "Proxy Policy",
  subtitle: "NYSE regulations | Shoutout Nick!",
  intro: [
    "Whether proxies are allowed depends on the format and the event. Check your format below before you sleeve up.",
    "On-demand side events are Casual REL: proxies and gold-border cards are welcome in every format.",
  ],
  guidelines: [
    "A proxy is a legal Magic: the Gathering card that has had certain information either blanked out or has had certain information blacked out (with black Sharpie marker).",
    "Please strongly consider using MDFC helper cards as your proxies as they are among the best options available.",
    "All information of the proxied card must be recorded, and easily legible. For example, a Mox Sapphire would need to reflect its mana cost (zero), card type (artifact), and text (tap to add one blue mana to your mana pool).",
    "Black Sharpie marker is excellent for this. Pen markings/drawings are not acceptable and will not be allowed.",
    "It should always be clear, to you, your opponent, and the judge staff, what your proxies are.",
    "International Edition and Collector's Edition cards are wonderful proxies, and are acceptable.",
    "Printouts, either those that have been glued to Magic cards, or those that are inserted into sleeves, are marked cards, and are not legal proxies. The thickness of the card has been altered, and this will make the card marked for all intents and purposes.",
    "Fake Magic cards of any kind are not legal proxies.",
    "Proxies should not be used as a form of gamesmanship to try and confuse opponents, and gain an advantage in the game itself.",
    "If you have questions about your proxies, please arrive early enough to speak with a member of the judge staff.",
  ],
  formats: [
    {
      format: "Vintage",
      rule: "Up to 15 proxies allowed in the Vintage main event.",
      details: [
        "Vintage is an exceptionally expensive format, and the purpose of a proxy is to lower the barrier of entry a little bit, so that players who are passionate about the format are able to play in an event that they would otherwise not have been able to play in.",
        "Using 15 copies of the same card for proxies will not be accepted, as it will create confusion. If you needed to proxy a playset of Moxen, proxying a Mox on a land of its corresponding type would be a great idea.",
      ],
    },
    { format: "Legacy", rule: "No proxies allowed." },
    { format: "Premodern", rule: "No proxies allowed." },
    { format: "Pauper", rule: "Pauper is played in on-demand side events: proxies and gold-border cards welcome." },
  ],
  finalWord: "Our Head Judge will make determination on the legality of a proxy and their decision is final.",
};
