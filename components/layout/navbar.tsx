"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The theme is only known in the browser.
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <nav className="flex w-full flex-col items-end gap-2 px-4 py-4 md:px-8">
      <div className="flex flex-wrap justify-end gap-x-4 text-sm italic">
        {navLinks.map(({ label, href }) => (
          <Link key={href} href={href} className={cn("hover:text-muted-foreground", isActiveLink(pathname, href) && "underline")}>
            {label}
          </Link>
        ))}
      </div>
      <button className="text-xs italic" onClick={() => setTheme(isDark ? "light" : "dark")}>
        {isDark ? "Turn on the lights" : "Turn off the lights"}
      </button>
    </nav>
  );
}

function isActiveLink(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
