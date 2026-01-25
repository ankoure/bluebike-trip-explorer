/**
 * Manifest service for fetching available months from the data bucket
 */

import { getSystemConfig } from '../config/systems';

export interface ManifestData {
  [systemId: string]: string[];
}

export interface MonthOption {
  value: string;
  label: string;
}

/**
 * Formats a month value (YYYYMM) into a human-readable label
 */
export function formatMonthLabel(monthValue: string): string {
  const year = monthValue.substring(0, 4);
  const month = parseInt(monthValue.substring(4, 6), 10);
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return `${monthNames[month - 1]} ${year}`;
}

/**
 * Converts an array of month values to MonthOption objects
 */
export function monthsToOptions(months: string[]): MonthOption[] {
  return months
    .sort((a, b) => b.localeCompare(a)) // Sort descending (newest first)
    .map(value => ({
      value,
      label: formatMonthLabel(value)
    }));
}

/**
 * Fetches the manifest from the data bucket
 * @param baseUrl - Optional base URL override
 * @returns Promise resolving to the manifest data
 */
export async function fetchManifest(baseUrl?: string): Promise<ManifestData> {
  const config = getSystemConfig();
  const url = baseUrl || config.dataUrl;

  if (!url) {
    console.warn('No data URL configured, cannot fetch manifest');
    return {};
  }

  const manifestUrl = url.endsWith('/')
    ? `${url}manifest.json`
    : `${url}/manifest.json`;

  const response = await fetch(manifestUrl);

  if (!response.ok) {
    throw new Error(`Failed to fetch manifest: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Gets available months for a specific system from the manifest
 * @param manifest - The manifest data
 * @param systemId - The system ID to get months for
 * @returns Array of MonthOption objects
 */
export function getMonthsFromManifest(manifest: ManifestData, systemId: string): MonthOption[] {
  const months = manifest[systemId];
  if (!months || !Array.isArray(months)) {
    return [];
  }
  return monthsToOptions(months);
}

/**
 * Gets the default month (most recent) for a system from the manifest
 * @param manifest - The manifest data
 * @param systemId - The system ID
 * @returns The most recent month value, or undefined if none available
 */
export function getDefaultMonthFromManifest(manifest: ManifestData, systemId: string): string | undefined {
  const months = manifest[systemId];
  if (!months || !Array.isArray(months) || months.length === 0) {
    return undefined;
  }
  // Return the most recent month (after sorting descending)
  return [...months].sort((a, b) => b.localeCompare(a))[0];
}
