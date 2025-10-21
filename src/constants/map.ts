import type { MapViewState } from "@deck.gl/core";

/**
 * Initial view state for the map
 * Centered on Boston, MA
 */
export const INITIAL_VIEW_STATE: MapViewState = {
  longitude: -71.0589,
  latitude: 42.3601,
  zoom: 11,
  maxZoom: 16,
  pitch: 40,
  bearing: 0,
};

/**
 * MapTiler API key from environment variables
 */
const MAP_KEY = import.meta.env.VITE_MAPTILER_KEY;

/**
 * MapTiler street map style URL
 */
export const MAP_STYLE = `https://api.maptiler.com/maps/streets/style.json?key=${MAP_KEY}`;
