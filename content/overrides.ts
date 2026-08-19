/**
 * Display-layer corrections for known data problems in the live API.
 *
 * These are applied when rendering only — the remote records are left exactly
 * as they are so the client's admin dashboard keeps writing the same shapes.
 * Fix them upstream in the dashboard and these entries become no-ops.
 */

/**
 * Project id → corrected category.
 *
 * 27 — "Legislative Assembly, Amaravati, Andhra Pradesh" is stored as
 * Hospitality. It is a state legislature building, so it belongs under
 * Corporate & Government; leaving it in Hospitality both misleads visitors
 * and inflates the hospitality count on the filter bar.
 */
export const categoryOverrides: Record<number, string> = {
  27: 'Corporate & Government',
}

/**
 * Project id → corrected display name.
 *
 * 5 — " Golden Triangle Project" is stored with a leading space, which breaks
 *     alphabetical sorting and produces a malformed slug.
 * 27 — the stored name repeats the state, which the country/location rail
 *     already carries.
 */
export const nameOverrides: Record<number, string> = {
  5: 'Golden Triangle Project',
  27: 'Legislative Assembly, Amaravati',
}

/**
 * Categories rendered in filter order. Hospitality leads because it is the
 * largest body of work; the long tail follows by volume.
 */
export const categoryOrder = [
  'Hospitality',
  'Residential',
  'Corporate & Government',
  'Recreational',
  'Mixed Use',
  'Educational - House of Worship',
] as const

/** Display labels for categories whose stored value reads awkwardly. */
export const categoryLabels: Record<string, string> = {
  'Educational - House of Worship': 'Educational & House of Worship',
}

/** Country display labels — the API stores full formal names. */
export const countryLabels: Record<string, string> = {
  'Kingdom of Saudi Arabia': 'Saudi Arabia',
  'United Arab Emirates': 'United Arab Emirates',
}
