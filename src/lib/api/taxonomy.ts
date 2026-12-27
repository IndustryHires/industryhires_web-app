import { cache } from "react";
import { apiData } from "@/lib/api/client";
import type { TaxonomyBundle } from "@/lib/api/types";

export async function fetchTaxonomies(signal?: AbortSignal) {
  return apiData<TaxonomyBundle>("/locations/taxonomies", { signal });
}

/** Dedupes taxonomy fetches across streamed homepage sections in one request. */
export const getTaxonomies = cache(fetchTaxonomies);
