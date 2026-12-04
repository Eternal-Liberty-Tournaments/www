import Link from "next/link";

export type EventSection = "overview" | "badges" | "schedule" | "main" | "ondemand" | "guests" | "venue" | "proxy" | "info";

const items: { id: EventSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "badges", label: "Badges & Registration" },
  { id: "schedule", label: "Schedule" },
  { id: "main", label: "Main Events" },
  { id: "ondemand", label: "On-Demand" },
  { id: "guests", label: "Guests" },
  { id: "venue", label: "Travel & Hotels" },
  { id: "proxy", label: "Proxy Policy" },
  { id: "info", label: "Event Info" },
];

/** Event-level menu: every section about one event lives under that event (not in the main nav). */
export default function EventSubnav({
  slug, eventName, active, registrationUrl, sections,
}: {
  slug: string;
  eventName: string;
  active: EventSection;
  registrationUrl: string | null;
  /** Only sections this event actually has content for. */
  sections: EventSection[];
}) {
  return (
    <div className="subnav">
      <nav className="subnav-inner" aria-label={`${eventName} sections`}>
        <span className="subnav-title">{eventName}</span>
        {items.filter((i) => sections.includes(i.id)).map((i) => (
          <Link key={i.id} href={`/events/${slug}/#${i.id === "overview" ? "top" : i.id}`} className={i.id === active ? "active" : ""}>
            {i.label}
          </Link>
        ))}
        {registrationUrl && <a href={registrationUrl} className="btn btn-small subnav-cta" target="_blank" rel="noopener noreferrer">Get badges</a>}
      </nav>
    </div>
  );
}
