import type { FeatureCollection, Geometry } from 'geojson';
import type { TrackPoint } from '../db/activities';

/** `[longitude, latitude]`, the coordinate order of GeoJSON and MapLibre. */
export type LngLat = [number, number];

/** `[west, south, east, north]`. */
export type Bounds = [number, number, number, number];

/** Fixes less accurate than this are left out of the drawn line; they jump around. */
const MAX_ACCURACY_M = 50;

/**
 * A longer time without a stored point starts a new line segment. Pauses (for example a lift
 * ride) and GPS outages would otherwise be drawn as a straight jump.
 */
const MAX_GAP_MS = 60_000;

/** Splits the points into the line segments that are drawn. */
export function trackSegments(points: readonly TrackPoint[]): LngLat[][] {
  const segments: LngLat[][] = [];
  let current: LngLat[] = [];
  let previousAt = -Infinity;
  for (const point of points) {
    if (point.accuracy_m != null && point.accuracy_m > MAX_ACCURACY_M) continue;
    if (point.recorded_at - previousAt > MAX_GAP_MS && current.length) {
      segments.push(current);
      current = [];
    }
    current.push([point.lon, point.lat]);
    previousAt = point.recorded_at;
  }
  if (current.length) segments.push(current);
  return segments;
}

export function segmentBounds(segments: readonly LngLat[][]): Bounds | null {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const segment of segments) {
    for (const [lon, lat] of segment) {
      west = Math.min(west, lon);
      east = Math.max(east, lon);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  }
  return west <= east ? [west, south, east, north] : null;
}

export type TrackFeatureKind = 'line' | 'start' | 'end';

/**
 * The track as GeoJSON: one multi-line for all segments and, if `withEnds`, a start and an end
 * point. Each feature has a `kind` property, which the map layers filter on.
 */
export function trackGeoJSON(segments: readonly LngLat[][], withEnds: boolean): FeatureCollection {
  const features: FeatureCollection['features'] = [];
  const feature = (kind: TrackFeatureKind, geometry: Geometry) =>
    features.push({ type: 'Feature', properties: { kind }, geometry });

  const lines = segments.filter((segment) => segment.length > 1);
  if (lines.length) feature('line', { type: 'MultiLineString', coordinates: lines });

  const first = segments[0]?.[0];
  const lastSegment = segments[segments.length - 1];
  const last = lastSegment?.[lastSegment.length - 1];
  if (withEnds && first) feature('start', { type: 'Point', coordinates: first });
  if (withEnds && last && segments.flat().length > 1) feature('end', { type: 'Point', coordinates: last });

  return { type: 'FeatureCollection', features };
}
