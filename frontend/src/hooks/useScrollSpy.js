"use client";

import { useEffect, useState } from "react";

// Highlights the navigation link of the section currently on screen.
// `sectionIds` must be a stable array (defined outside the component).
export function useScrollSpy(sectionIds, offset = 140) {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "");

  useEffect(() => {
    function handleScroll() {
      // If none of the tracked sections exist in the DOM (e.g. on a detail
      // page), don't update — the Navbar derives the active id from the
      // pathname instead.
      const anyExists = sectionIds.some((id) => document.getElementById(id));
      if (!anyExists) return;

      const scrollPosition = window.scrollY + offset;
      let current = sectionIds[0] ?? "";

      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= scrollPosition) {
          current = id;
        }
      }

      setActiveId(current);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds, offset]);

  return activeId;
}
