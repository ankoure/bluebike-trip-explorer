/**
 * Bikeshare system configurations
 *
 * This file contains all the system-specific settings for different bikeshare systems.
 * Each system has its own data source, geographic settings, and field mappings.
 */

export interface SystemConfig {
  id: string;
  name: string;
  city: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  zoom: number;
  dataUrl: string;
  filePattern: string;
  availableMonths: Array<{ value: string; label: string }>;
  defaultMonth: string;
  fields: {
    // Maps canonical bike types to system-specific values in CSV
    bikeType: {
      electric: string;
      regular: string;
    };
    // Maps canonical user types to system-specific values in CSV
    userType: {
      member: string;
      casual: string;
    };
  };
  labels: {
    // UI display labels
    bikeTypeLabel: string;
    userTypeLabel: string;
    electricLabel: string;
    regularLabel: string;
    memberLabel: string;
    casualLabel: string;
  };
}

export const BIKESHARE_SYSTEMS: Record<string, SystemConfig> = {
  bluebikes: {
    id: 'bluebikes',
    name: 'Bluebikes',
    city: 'Boston, MA',
    coordinates: {
      latitude: 42.3601,
      longitude: -71.0589,
    },
    zoom: 11,
    dataUrl: 'https://d2pjyygeca78fz.cloudfront.net',
    filePattern: '{month}-bluebikes-tripdata.csv',
    availableMonths: [
      { value: '202509', label: 'September 2025' },
      { value: '202508', label: 'August 2025' },
      { value: '202507', label: 'July 2025' },
      { value: '202506', label: 'June 2025' },
      { value: '202505', label: 'May 2025' },
      { value: '202504', label: 'April 2025' },
      { value: '202503', label: 'March 2025' },
      { value: '202502', label: 'February 2025' },
      { value: '202501', label: 'January 2025' },
      { value: '202412', label: 'December 2024' },
      { value: '202411', label: 'November 2024' },
      { value: '202410', label: 'October 2024' },
    ],
    defaultMonth: '202509',
    fields: {
      bikeType: {
        electric: 'electric_bike',
        regular: 'classic_bike',
      },
      userType: {
        member: 'member',
        casual: 'casual',
      },
    },
    labels: {
      bikeTypeLabel: 'Bike Type',
      userTypeLabel: 'Member Type',
      electricLabel: 'Electric',
      regularLabel: 'Regular',
      memberLabel: 'Member',
      casualLabel: 'Casual',
    },
  },
  citibike: {
    id: 'citibike',
    name: 'Citi Bike',
    city: 'New York, NY',
    coordinates: {
      latitude: 40.7128,
      longitude: -74.0060,
    },
    zoom: 11,
    dataUrl: 'https://d2pjyygeca78fz.cloudfront.net', // To be configured
    filePattern: '{month}-citibike-tripdata_1.csv',
    availableMonths: [
      { value: '202509', label: 'September 2025' },
      { value: '202508', label: 'August 2025' },
      { value: '202507', label: 'July 2025' },
      { value: '202506', label: 'June 2025' },
      { value: '202505', label: 'May 2025' },
      { value: '202504', label: 'April 2025' },
    ],
    defaultMonth: '202509',
    fields: {
      bikeType: {
        electric: 'electric',
        regular: 'classic',
      },
      userType: {
        member: 'subscriber',
        casual: 'customer',
      },
    },
    labels: {
      bikeTypeLabel: 'Bike Type',
      userTypeLabel: 'Subscriber Type',
      electricLabel: 'Electric',
      regularLabel: 'Classic',
      memberLabel: 'Subscriber',
      casualLabel: 'Customer',
    },
  },
  divvy: {
    id: 'divvy',
    name: 'Divvy',
    city: 'Chicago, IL',
    coordinates: {
      latitude: 41.8781,
      longitude: -87.6298,
    },
    zoom: 11,
    dataUrl: '', // To be configured
    filePattern: '{month}_divvy_tripdata.csv',
    availableMonths: [
      { value: '202509', label: 'September 2025' },
      { value: '202508', label: 'August 2025' },
      { value: '202507', label: 'July 2025' },
      { value: '202506', label: 'June 2025' },
      { value: '202505', label: 'May 2025' },
      { value: '202504', label: 'April 2025' },
    ],
    defaultMonth: '202509',
    fields: {
      bikeType: {
        electric: 'electric_bike',
        regular: 'classic_bike',
      },
      userType: {
        member: 'member',
        casual: 'casual',
      },
    },
    labels: {
      bikeTypeLabel: 'Bike Type',
      userTypeLabel: 'Member Type',
      electricLabel: 'Electric',
      regularLabel: 'Classic',
      memberLabel: 'Member',
      casualLabel: 'Casual',
    },
  },
  baywheels: {
    id: 'baywheels',
    name: 'Bay Wheels',
    city: 'San Francisco Bay Area, CA',
    coordinates: {
      latitude: 37.7749,
      longitude: -122.4194,
    },
    zoom: 11,
    dataUrl: '', // To be configured
    filePattern: '{month}_baywheels_tripdata.csv',
    availableMonths: [
      { value: '202509', label: 'September 2025' },
      { value: '202508', label: 'August 2025' },
      { value: '202507', label: 'July 2025' },
      { value: '202506', label: 'June 2025' },
      { value: '202505', label: 'May 2025' },
      { value: '202504', label: 'April 2025' },
    ],
    defaultMonth: '202509',
    fields: {
      bikeType: {
        electric: 'electric_bike',
        regular: 'classic_bike',
      },
      userType: {
        member: 'member',
        casual: 'casual',
      },
    },
    labels: {
      bikeTypeLabel: 'Bike Type',
      userTypeLabel: 'Member Type',
      electricLabel: 'Electric',
      regularLabel: 'Classic',
      memberLabel: 'Member',
      casualLabel: 'Casual',
    },
  },
};

// Default system to use (can be overridden by environment variable)
export const DEFAULT_SYSTEM_ID = import.meta.env.VITE_BIKESHARE_SYSTEM || 'bluebikes';

export function getSystemConfig(systemId: string = DEFAULT_SYSTEM_ID): SystemConfig {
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
