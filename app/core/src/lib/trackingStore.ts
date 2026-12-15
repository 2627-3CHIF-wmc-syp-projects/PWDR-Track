/**
 * In-memory recording state shared by the UI, the foreground watcher, and the background task.
 * The database is the source of truth; this store mirrors it for the screen. It has no
 * dependencies so that every module can import it without a cycle.
 */
export type RecordingStatus = 'idle' | 'recording' | 'paused';

/** A state change in progress; the controls are disabled while it is set. */
export type Transition = 'restoring' | 'starting' | 'pausing' | 'resuming' | 'stopping';

export type LivePosition = {
  recordedAt: number;
  lat: number;
  lon: number;
  /** Altitude in metres as reported by the GPS, or null if the fix has none. */
  altM: number | null;
  accuracyM: number | null;
};

export type TrackingState = {
  status: RecordingStatus;
  transition: Transition | null;
  /** The active recording, set while recording or paused. */
  activityId: string | null;
  startedAt: number | null;
  /** Highest stored `seq` of the active recording. */
  lastSeq: number;
  /** True when the background task runs alongside the foreground watcher. */
  backgroundEnabled: boolean;
  /** Newest fix from either source, or the newest stored point after a restore. */
  position: LivePosition | null;
};

const IDLE: TrackingState = {
  status: 'idle',
  transition: null,
  activityId: null,
  startedAt: null,
  lastSeq: 0,
  backgroundEnabled: false,
  position: null,
};

let state: TrackingState = IDLE;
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

export function resetTrackingState(): void {
  updateTrackingState(IDLE);
}

/** Shows a fix on screen unless a newer one is already shown. */
export function showPosition(position: LivePosition): void {
  if (state.position && position.recordedAt <= state.position.recordedAt) return;
  updateTrackingState({ position });
}
