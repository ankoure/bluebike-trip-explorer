/**
 * Data source configuration
 */

import { getSystemConfig } from '../config/systems';

/**
 * Generates the path to the pre-aggregated flow data JSON file for a given month and system
 * @param month - Month in YYYYMM format
 * @param systemId - Optional system ID (defaults to current system)
 * @returns URL to the JSON file
 */
export function getTripDataPath(month: string, systemId?: string): string {
  const config = getSystemConfig(systemId);
  const filename = config.filePattern.replace('{month}', month);
  if (!config.dataUrl) {
    return `/${filename}`;
  }
  // Remove trailing slash from dataUrl if present to avoid double slashes
  const baseUrl = config.dataUrl.endsWith('/') ? config.dataUrl.slice(0, -1) : config.dataUrl;
  return `${baseUrl}/${filename}`;
}

/**
 * Get available months for a specific system
 * @param systemId - Optional system ID (defaults to current system)
 * @returns Array of available months
 */
export function getAvailableMonths(systemId?: string) {
  const config = getSystemConfig(systemId);
  return config.availableMonths;
}

/**
 * Get default month for a specific system
 * @param systemId - Optional system ID (defaults to current system)
 * @returns Default month in YYYYMM format
 */
export function getDefaultMonth(systemId?: string): string {
  const config = getSystemConfig(systemId);
  return config.defaultMonth;
}

// Legacy exports for backwards compatibility
export const AVAILABLE_MONTHS = getAvailableMonths();
export const DEFAULT_MONTH = getDefaultMonth();
export const TRIP_DATA_PATH = getTripDataPath(DEFAULT_MONTH);
