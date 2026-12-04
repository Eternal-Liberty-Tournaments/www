"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Main links: inline on wide screens; behind a Menu button on phones (closes on navigation). */
export default function MobileMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="main-menu">
      <button className="menu-button" aria-expanded={open} aria-controls="main-links" onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true">{open ? "✕" : "☰"}</span> Menu
      </button>
      <div id="main-links" className={`nav-links${open ? " open" : ""}`} onClick={() => setOpen(false)}>
        {children}
      </div>
    </div>
  );
}
