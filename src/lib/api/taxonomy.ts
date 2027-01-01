import { cache } from "react";
import { apiData } from "@/lib/api/client";
import type { TaxonomyBundle } from "@/lib/api/types";
import { departmentLabel } from "@/lib/labels";

export async function fetchTaxonomies(signal?: AbortSignal) {
  const taxonomies = await apiData<TaxonomyBundle>("/locations/taxonomies", { signal });
  return {
    ...taxonomies,
    departments: taxonomies.departments.map((d) => ({
      ...d,
      name: departmentLabel(d.name) ?? d.name,
    })),
  };
}

/** Dedupes taxonomy fetches across streamed homepage sections in one request. */
export const getTaxonomies = cache(fetchTaxonomies);
