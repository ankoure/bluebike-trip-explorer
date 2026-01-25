import type { Color } from "@deck.gl/core";

/**
 * Color palette for inbound flows (source -> target)
 * Uses grey -> teal/blue sequential color scheme
 * Grey at low end for visibility, truncated to avoid dark blue
 */
export const inFlowColors: Color[] = [
  [180, 180, 180],
  [150, 200, 190],
  [127, 205, 187],
  [65, 182, 196],
  [29, 145, 192],
  [44, 114, 178],
];

/**
 * Color palette for outbound flows (target destination)
 * Uses grey -> orange/red sequential color scheme
 * Grey at low end for visibility, truncated to avoid dark red
 */
export const outFlowColors: Color[] = [
  [180, 180, 180],
  [220, 180, 140],
  [254, 178, 76],
  [253, 141, 60],
  [252, 78, 42],
  [227, 56, 48],
];

/**
 * Station colors for visualization
 */
export const STATION_COLORS = {
  selected: [255, 140, 0, 200] as Color,
  default: [100, 100, 100, 100] as Color,
} as const;
