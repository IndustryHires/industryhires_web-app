import { cacheLife } from "next/cache";
import { fetchTaxonomies } from "@/lib/api/taxonomy";
import { fetchHomeBoard, type HomeBoard } from "@/lib/home-board";
import type { TaxonomyBundle } from "@/lib/api/types";

/*
 * Cached for a minute at a time, so jobs are part of the page's HTML and show without JavaScript.
 * Render these outside <Suspense>: Next streams a boundary as hidden HTML that needs a script to show.
 */

/** If the API is down, try again within seconds. Five minutes is the shortest "expire" Next will prerender. */
const RETRY_SOON = { stale: 30, revalidate: 5, expire: 300 };

export async function getHomeBoard(): Promise<HomeBoard | null> {
  "use cache";
  try {
    const board = await fetchHomeBoard();
    cacheLife("minutes");
    return board;
  } catch {
    cacheLife(RETRY_SOON);
    return null;
  }
}

export async function getHomeTaxonomies(): Promise<TaxonomyBundle | null> {
  "use cache";
  try {
    const taxonomies = await fetchTaxonomies();
    cacheLife("minutes");
    return taxonomies;
  } catch {
    cacheLife(RETRY_SOON);
    return null;
  }
}
