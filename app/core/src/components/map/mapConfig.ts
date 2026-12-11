import type { Scheme } from '../../theme';
import { lightColors } from '../../theme';

/**
 * Map sources. OpenSkiMap does not permit direct use of its tiles in other apps, so the map
 * combines two open services that need no API key:
 *
 * - Basemap: OpenFreeMap vector styles (OpenMapTiles schema, OpenStreetMap data).
 * - Pistes and lifts: the OpenSnowMap raster overlay (transparent 256 px tiles, CC-BY-SA).
 *
 * MapLibre shows the attribution of both behind the info button on the map.
 */
export const MAP_STYLE_URLS: Record<Scheme, string> = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};

export const PISTE_TILE_URL = 'https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png';
export const PISTE_MAX_ZOOM = 18;
export const PISTE_ATTRIBUTION =
  '<a href="https://www.opensnowmap.org">© OpenSnowMap.org</a> (CC-BY-SA), ' +
  '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';

/** Route id of the full screen map for the record screen: the active recording, or none. */
export const LIVE_MAP_ID = 'live';

/** Shown until a position or a track is known: the Alps. */
export const DEFAULT_CENTER: [number, number] = [11.4, 47.1];
export const DEFAULT_ZOOM = 5;
/** Zoom when the map centers on the current position. */
export const FOLLOW_ZOOM = 16;
export const MAX_ZOOM = 18;

/**
 * Track colors. The same in both themes, so the line keeps its contrast on the light and the dark
 * basemap: hi-vis lime with a black casing, which stands apart from the piste colors (green,
 * blue, red, black) of the overlay.
 */
export const TRACK_COLORS = {
  line: lightColors.accent,
  casing: lightColors.text,
  start: lightColors.background,
};
