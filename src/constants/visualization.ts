/**
 * Visualization settings for the trip flow map
 */

/**
 * Number of top flows to display when no station is selected
 */
export const DEFAULT_FLOW_LIMIT = 100;

/**
 * Number of flows to display when a station is selected
 */
export const SELECTED_STATION_FLOW_LIMIT = 200000;

/**
 * Station visualization settings
 */
export const STATION_SETTINGS = {
  /** Radius for selected station marker */
  selectedRadius: 100,
  /** Radius for default station markers */
  defaultRadius: 50,
} as const;

/**
 * Arc layer settings
 */
export const ARC_SETTINGS = {
  /** Default stroke width for arc lines */
  strokeWidth: 2,
  /** Height offset for 3D arc effect */
  height: 0.3,
} as const;
