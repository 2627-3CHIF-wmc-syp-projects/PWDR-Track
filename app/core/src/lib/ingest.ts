import type { LocationObject } from 'expo-location';
import { appendPoints, getActiveActivity } from '../db/activities';
import type { NewLocationPoint } from '../db/schema';
import { getTrackingState, showPosition, updateTrackingState } from './trackingStore';

function toPoint({ timestamp, coords }: LocationObject): NewLocationPoint {
  return {
    recorded_at: Math.round(timestamp),
    lat: coords.latitude,
    lon: coords.longitude,
    alt_m: coords.altitude,
    accuracy_m: coords.accuracy,
    alt_accuracy_m: coords.altitudeAccuracy,
    speed_mps: coords.speed,
  };
}

/**
 * Entry point for fixes from the foreground watcher and the background task: shows the newest
 * fix and stores the batch in the active recording.
 *
 * In a headless background run (app closed) the store is empty, so the active recording is read
 * from the database.
 */
export async function ingestLocations(locations: readonly LocationObject[]): Promise<void> {
  if (!locations.length) return;
  const points = locations.map(toPoint);
  const newest = points.reduce((a, b) => (b.recorded_at > a.recorded_at ? b : a));
  showPosition({
    recordedAt: newest.recorded_at,
    lat: newest.lat,
    lon: newest.lon,
    altM: newest.alt_m,
    accuracyM: newest.accuracy_m,
  });

  const activityId = getTrackingState().activityId ?? (await getActiveActivity())?.id;
  if (!activityId) return;
  const { lastSeq } = await appendPoints(activityId, points);
  if (getTrackingState().activityId === activityId) updateTrackingState({ lastSeq });
}
