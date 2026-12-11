import type { LocationObject } from 'expo-location';

/**
 * In-memory tracking state shared by the UI, the foreground watcher, and the background task.
 * It has no dependencies so that the background task can import it without a cycle.
 */
export type TrackingStatus = 'idle' | 'starting' | 'tracking' | 'stopping';

export type TrackingState = {
  status: TrackingStatus;
  /** True when the background task runs alongside the foreground watcher. */
  backgroundEnabled: boolean;
  /** Newest fix from either source. */
  location: LocationObject | null;
};

let state: TrackingState = { status: 'idle', backgroundEnabled: false, location: null };
const listeners = new Set<() => void>();

export function getTrackingState(): TrackingState {
  return state;
}

export function subscribeTracking(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateTrackingState(patch: Partial<TrackingState>): void {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

/**
 * Stores the newest fix of a batch. Fixes older than the current one are dropped, because the
 * foreground watcher and the background task report overlapping positions.
 */
export function recordLocations(locations: readonly LocationObject[]): void {
  if (!locations.length) return;
  const newest = locations.reduce((a, b) => (b.timestamp > a.timestamp ? b : a));
  if (state.location && newest.timestamp <= state.location.timestamp) return;
  updateTrackingState({ location: newest });
}
