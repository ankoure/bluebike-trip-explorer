import type { MapViewState } from "@deck.gl/core";
import { getSystemConfig } from '../config/systems';

/**
 * Get initial view state for the map based on the current system
 * @param systemId - Optional system ID (defaults to current system)
 * @returns MapViewState object with coordinates and zoom level
 */
export function getInitialViewState(systemId?: string): MapViewState {
  const config = getSystemConfig(systemId);
  return {
    longitude: config.coordinates.longitude,
    latitude: config.coordinates.latitude,
    zoom: config.zoom,
    maxZoom: 16,
    pitch: 40,
    bearing: 0,
  };
}

/**
 * Initial view state for the map
 * Uses the default system from environment or config
 */
export const INITIAL_VIEW_STATE: MapViewState = getInitialViewState();

/**
 * MapTiler API key from environment variables
 */
const MAP_KEY = import.meta.env.VITE_MAPTILER_KEY;

/**
 * MapTiler street map style URL
 */
export const MAP_STYLE = `https://api.maptiler.com/maps/streets/style.json?key=${MAP_KEY}`;
