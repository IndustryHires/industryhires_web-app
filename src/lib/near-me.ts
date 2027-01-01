import type { BoardLocation } from "@/lib/home-board";

/**
 * Rough centres of industrial places, as [latitude, longitude]. The API has no coordinates.
 * Add a line here when a new location is added, or "current location" will skip it.
 */
const PLACES: Record<string, [number, number]> = {
  ankleshwar: [21.63, 73.0],
  dahej: [21.71, 72.58],
  jhagadia: [21.72, 73.15],
  panoli: [21.54, 72.97],
  bharuch: [21.71, 72.99],
  surat: [21.17, 72.83],
  hazira: [21.11, 72.65],
  vapi: [20.37, 72.91],
  vadodara: [22.31, 73.18],
  ahmedabad: [23.02, 72.57],
  mumbai: [19.08, 72.88],
  pune: [18.52, 73.86],
  hyderabad: [17.39, 78.49],
  visakhapatnam: [17.69, 83.22],
  chennai: [13.08, 80.27],
  bengaluru: [12.97, 77.59],
  delhi: [28.61, 77.21],
  kolkata: [22.57, 88.36],
};

/** Location names look like "Panoli, Gujarat". */
function centreOf(location: BoardLocation) {
  return PLACES[location.name.split(",")[0].trim().toLowerCase()];
}

function distanceKm([lat1, lng1]: [number, number], [lat2, lng2]: [number, number]) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

/** The closest place with open jobs, worked out in the browser. Null if none has known coordinates. */
export function nearestLocation(locations: BoardLocation[], here: [number, number]) {
  let best: { location: BoardLocation; km: number } | null = null;
  for (const location of locations) {
    const centre = centreOf(location);
    if (!centre || location.count === 0) continue;
    const km = distanceKm(here, centre);
    if (!best || km < best.km) best = { location, km };
  }
  return best;
}

/** Asks the browser for the visitor's position. It is used once and never sent anywhere. */
export function currentPosition() {
  return new Promise<[number, number]>((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("This browser cannot share your location. Choose a place from the list."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve([coords.latitude, coords.longitude]),
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? "Location is turned off for this site. Allow it in your browser, or choose a place from the list."
              : "We could not find your location. Choose a place from the list.",
          ),
        ),
      { timeout: 10_000, maximumAge: 300_000 },
    );
  });
}
