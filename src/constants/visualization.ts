/**
 * Visualization settings for the trip flow map
 */

/**
 * Default percentage of flows to display (0-100)
 */
export const DEFAULT_FLOW_PERCENTAGE = 100;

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
