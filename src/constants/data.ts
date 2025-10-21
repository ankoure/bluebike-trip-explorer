/**
 * Data source configuration
 */

/**
 * Available months for trip data
 * Format: YYYYMM (e.g., 202509 for September 2025)
 */
export const AVAILABLE_MONTHS = [
  { value: "202509", label: "September 2025" },
  { value: "202508", label: "August 2025" },
  { value: "202507", label: "July 2025" },
  { value: "202506", label: "June 2025" },
  // Add more months as data becomes available
];

/**
 * Default month to load on startup
 */
export const DEFAULT_MONTH = "202509";

/**
 * Generates the path to the trip data CSV file for a given month
 * @param month - Month in YYYYMM format
 * @returns Path to the CSV file
 */
export function getTripDataPath(month: string): string {
  return `/${month}-bluebikes-tripdata.csv`;
}

/**
 * Path to the Bluebikes trip data CSV file
 * This should be placed in the public directory
 * @deprecated Use getTripDataPath() instead
 */
export const TRIP_DATA_PATH = getTripDataPath(DEFAULT_MONTH);
