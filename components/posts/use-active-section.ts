import { useEffect, useState } from "react";
import type { Section } from "@/lib/posts";

/** Id of the heading closest to the top of the screen. */
export function useActiveSection(sections: Section[]) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const update = () => {
      const offset = window.innerHeight * 0.1;
      let closest = { id: "", distance: Infinity };

      for (const { id } of sections) {
        const element = document.getElementById(id);
        if (!element) continue;
        const distance = Math.abs(element.getBoundingClientRect().top - offset);
        if (distance < closest.distance) closest = { id, distance };
      }
      setActiveId(closest.id);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections]);

  return activeId;
}
