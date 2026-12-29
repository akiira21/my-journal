"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** A thin bar at the top of the screen while the next page loads. */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onStart = (event: Event) => setLoading((event as CustomEvent<boolean>).detail);
    window.addEventListener("navigation-start", onStart);
    return () => window.removeEventListener("navigation-start", onStart);
  }, []);

  // The address changes once the new page (or its skeleton) is on screen.
  useEffect(() => setLoading(false), [pathname]);

  return loading ? <div role="progressbar" aria-label="Loading page" className="progress-bar" /> : null;
}
