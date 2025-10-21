import type { Color } from "@deck.gl/core";

/**
 * Color palette for inbound flows (source -> target)
 * Uses a yellow-green-blue sequential color scheme
 */
export const inFlowColors: Color[] = [
  [255, 255, 204],
  [199, 233, 180],
  [127, 205, 187],
  [65, 182, 196],
  [29, 145, 192],
  [34, 94, 168],
  [12, 44, 132],
];

/**
 * Color palette for outbound flows (target destination)
 * Uses a yellow-orange-red sequential color scheme
 */
export const outFlowColors: Color[] = [
  [255, 255, 178],
  [254, 217, 118],
  [254, 178, 76],
  [253, 141, 60],
  [252, 78, 42],
  [227, 26, 28],
  [177, 0, 38],
];

/**
 * Station colors for visualization
 */
export const STATION_COLORS = {
  selected: [255, 140, 0, 200] as Color,
  default: [100, 100, 100, 100] as Color,
} as const;
