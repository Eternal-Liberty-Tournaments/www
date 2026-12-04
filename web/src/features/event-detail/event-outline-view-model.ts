"use client";

import { useEffect, useMemo, useReducer } from "react";
import { initialOutlineState, outlineReducer } from "./event-outline-reducer";

/** Tracks which page section is being read (scroll-spy) and handles outline clicks. */
export function useEventOutlineViewModel(sectionIds: string[]) {
  const [state, dispatch] = useReducer(outlineReducer, sectionIds[0] ?? "top", initialOutlineState);
  const key = sectionIds.join(",");

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        dispatch({ type: "sectionsInView", ids: sectionIds.filter((id) => visible.has(id)), now: Date.now() });
      },
      // A section counts as "being read" when it crosses the upper third of the screen.
      { rootMargin: "-15% 0px -60% 0px" },
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for sectionIds
  }, [key]);

  const actions = useMemo(
    () => ({
      onSectionPress: (id: string) => {
        dispatch({ type: "sectionPressed", id, now: Date.now() });
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `#${id}`);
      },
    }),
    [],
  );

  return { state, actions };
}
