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
 * Base URL for CSV data files (CloudFront distribution)
 * Override with VITE_CSV_BASE_URL environment variable
 */
const CSV_BASE_URL = import.meta.env.VITE_CSV_BASE_URL || '';

/**
 * Generates the path to the trip data CSV file for a given month
 * @param month - Month in YYYYMM format
 * @returns URL to the CSV file
 */
export function getTripDataPath(month: string): string {
  const filename = `${month}-bluebikes-tripdata.csv`;
  return CSV_BASE_URL ? `${CSV_BASE_URL}/${filename}` : `/${filename}`;
}

/**
 * Path to the Bluebikes trip data CSV file
 * This should be placed in the public directory
 * @deprecated Use getTripDataPath() instead
 */
export const TRIP_DATA_PATH = getTripDataPath(DEFAULT_MONTH);
