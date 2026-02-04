/**
 * Configuration for a bikeshare system.
 *
 * Each supported city has a SystemConfig that defines its geographic settings,
 * data source configuration, and UI customization. This allows the app to
 * support multiple bikeshare systems with different terminology and data formats.
 *
 * @example
 * ```typescript
 * const bluebikesConfig: SystemConfig = {
 *   id: "bluebikes",
 *   name: "Bluebikes",
 *   city: "Boston, MA",
 *   coordinates: { latitude: 42.3601, longitude: -71.0589 },
 *   zoom: 11,
 *   // ... other fields
 * };
 * ```
 */
export interface SystemConfig {
  /** Unique identifier for the system (lowercase, no spaces) */
  id: string;
  /** Display name of the bikeshare system (e.g., "Bluebikes") */
  name: string;
  /** City/region name for display (e.g., "Boston, MA") */
  city: string;
  /** Geographic center point for initial map view */
  coordinates: {
    latitude: number;
    longitude: number;
  };
  /** Initial map zoom level (typically 10-14) */
  zoom: number;
  /** Base URL for data files (usually set via VITE_CSV_BASE_URL env var) */
  dataUrl: string;
  /** Filename pattern with {month} placeholder (e.g., "bluebikes_{month}_flows.json") */
  filePattern: string;
  /** Fallback list of available months if manifest.json is unavailable */
  availableMonths: Array<{ value: string; label: string }>;
  /** Default month to load in YYYYMM format */
  defaultMonth: string;
  /**
   * Maps canonical field names to system-specific values in the data.
   * Different bikeshare systems use different terminology in their data feeds.
   */
  fields: {
    /** Maps canonical bike types to system-specific values */
    bikeType: {
      /** Value for electric bikes (e.g., "electric_bike" or "electric") */
      electric: string;
      /** Value for regular bikes (e.g., "classic_bike" or "classic") */
      regular: string;
    };
    /** Maps canonical user types to system-specific values */
    userType: {
      /** Value for members (e.g., "member" or "subscriber") */
      member: string;
      /** Value for casual users (e.g., "casual" or "customer") */
      casual: string;
    };
  };
  /**
   * UI labels for filter controls.
   * Allows customization of terminology per system (e.g., "Member" vs "Subscriber").
   */
  labels: {
    /** Section header for bike type filter (e.g., "Bike Type") */
    bikeTypeLabel: string;
    /** Section header for user type filter (e.g., "Member Type") */
    userTypeLabel: string;
    /** Button label for electric bikes (e.g., "Electric") */
    electricLabel: string;
    /** Button label for regular bikes (e.g., "Classic" or "Regular") */
    regularLabel: string;
    /** Button label for members (e.g., "Member" or "Subscriber") */
    memberLabel: string;
    /** Button label for casual users (e.g., "Casual" or "Customer") */
    casualLabel: string;
  };
}