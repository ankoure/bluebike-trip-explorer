/**
 * Bikeshare system configurations
 *
 * This file contains all the system-specific settings for different bikeshare systems.
 * Each system has its own data source, geographic settings, and field mappings.
 *
 * NOTE: The `availableMonths` field is now a fallback. The app will first try to fetch
 * available months from the manifest.json file in the data bucket. If the manifest
 * cannot be fetched or doesn't contain data for a system, these hardcoded values are used.
 */

import type { SystemConfig } from "../types/system";

export const BIKESHARE_SYSTEMS: Record<string, SystemConfig> = {
  bluebikes: {
    id: "bluebikes",
    name: "Bluebikes",
    city: "Boston, MA",
    coordinates: {
      latitude: 42.3601,
      longitude: -71.0589,
    },
    zoom: 11,
    dataUrl: "",
    filePattern: "bluebikes_{month}_flows.json",
    availableMonths: [
      { value: "202509", label: "September 2025" },
      { value: "202508", label: "August 2025" },
      { value: "202507", label: "July 2025" },
      { value: "202506", label: "June 2025" },
    ],
    defaultMonth: "202509",
    fields: {
      bikeType: {
        electric: "electric_bike",
        regular: "classic_bike",
      },
      userType: {
        member: "member",
        casual: "casual",
      },
    },
    labels: {
      bikeTypeLabel: "Bike Type",
      userTypeLabel: "Member Type",
      electricLabel: "Electric",
      regularLabel: "Regular",
      memberLabel: "Member",
      casualLabel: "Casual",
    },
  },
  citibike: {
    id: "citibike",
    name: "Citi Bike",
    city: "New York, NY",
    coordinates: {
      latitude: 40.7128,
      longitude: -74.006,
    },
    zoom: 11,
    dataUrl: "", // To be configured
    filePattern: "citibikes_{month}_flows.json",
    availableMonths: [{ value: "202509", label: "September 2025" }],
    defaultMonth: "202509",
    fields: {
      bikeType: {
        electric: "electric",
        regular: "classic",
      },
      userType: {
        member: "subscriber",
        casual: "customer",
      },
    },
    labels: {
      bikeTypeLabel: "Bike Type",
      userTypeLabel: "Subscriber Type",
      electricLabel: "Electric",
      regularLabel: "Classic",
      memberLabel: "Subscriber",
      casualLabel: "Customer",
    },
  },
  divvy: {
    id: "divvy",
    name: "Divvy",
    city: "Chicago, IL",
    coordinates: {
      latitude: 41.8781,
      longitude: -87.6298,
    },
    zoom: 11,
    dataUrl: "", // To be configured
    filePattern: "divvy_{month}_flows.json",
    availableMonths: [
      { value: "202509", label: "September 2025" },
      { value: "202508", label: "August 2025" },
      { value: "202507", label: "July 2025" },
      { value: "202506", label: "June 2025" },
    ],
    defaultMonth: "202509",
    fields: {
      bikeType: {
        electric: "electric_bike",
        regular: "classic_bike",
      },
      userType: {
        member: "member",
        casual: "casual",
      },
    },
    labels: {
      bikeTypeLabel: "Bike Type",
      userTypeLabel: "Member Type",
      electricLabel: "Electric",
      regularLabel: "Classic",
      memberLabel: "Member",
      casualLabel: "Casual",
    },
  },
  baywheels: {
    id: "baywheels",
    name: "Bay Wheels",
    city: "San Francisco Bay Area, CA",
    coordinates: {
      latitude: 37.7749,
      longitude: -122.4194,
    },
    zoom: 11,
    dataUrl: "", // To be configured
    filePattern: "baywheels_{month}_flows.json",
    availableMonths: [
      { value: "202509", label: "September 2025" },
      { value: "202508", label: "August 2025" },
      { value: "202507", label: "July 2025" },
      { value: "202506", label: "June 2025" },
    ],
    defaultMonth: "202509",
    fields: {
      bikeType: {
        electric: "electric_bike",
        regular: "classic_bike",
      },
      userType: {
        member: "member",
        casual: "casual",
      },
    },
    labels: {
      bikeTypeLabel: "Bike Type",
      userTypeLabel: "Member Type",
      electricLabel: "Electric",
      regularLabel: "Classic",
      memberLabel: "Member",
      casualLabel: "Casual",
    },
  },
};

// Default system to use (can be overridden by environment variable)
export const DEFAULT_SYSTEM_ID =
  import.meta.env.VITE_BIKESHARE_SYSTEM || "bluebikes";

export function getSystemConfig(
  systemId: string = DEFAULT_SYSTEM_ID
): SystemConfig {
  const config = BIKESHARE_SYSTEMS[systemId];
  if (!config) {
    console.warn(`System '${systemId}' not found, falling back to 'bluebikes'`);
    return BIKESHARE_SYSTEMS.bluebikes;
  }

  // Override dataUrl with environment variable if provided
  const envDataUrl = import.meta.env.VITE_CSV_BASE_URL;
  if (envDataUrl) {
    config.dataUrl = envDataUrl;
  }

  return config;
}

export function getAvailableSystems(): SystemConfig[] {
  return Object.values(BIKESHARE_SYSTEMS);
}
