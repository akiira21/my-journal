import { cache } from "react";
import { db } from "./db";

/** The URL name, the value stored in the database, and the wording for each list. */
export const KINDS = {
  anime: { kind: "anime", title: "Anime", statuses: { watching: "Watching", watched: "Completed", planned: "Plan to watch" } },
  games: { kind: "game", title: "Games", statuses: { playing: "Playing", played: "Played", planned: "Want to play" } },
} as const;

export type KindSlug = keyof typeof KINDS;

/**
 * Returns null when there is no database (not configured, or unreachable during a build).
 * A failure at runtime is thrown, so Next.js keeps serving the last good page.
 */
export const getItems = cache(async () => {
  if (!process.env.DATABASE_URL) return null;
  try {
    return await db.item.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, kind: true, title: true, status: true, cover: true, score: true, hours: true },
    });
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("Interests: database unreachable during build.", error);
    return null;
  }
});

export type Item = NonNullable<Awaited<ReturnType<typeof getItems>>>[number];

/** Highest scored first, then newest. */
export const topItems = (items: Item[], count: number) =>
  [...items].sort((a, b) => (b.score ?? -1) - (a.score ?? -1)).slice(0, count);
