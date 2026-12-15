import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import {
  createActivity,
  deleteActivity,
  finishActivity,
  getActiveActivity,
  getNewestPoint,
  setActivityPaused,
} from '../db/activities';
import { LOCATION_TASK } from '../tasks/locationTask';
import { ingestLocations } from './ingest';
import { getRecordIntervalMs, saveRecordIntervalMs } from './recordingSettings';
import {
  getTrackingState,
  resetTrackingState,
  updateTrackingState,
  type Transition,
} from './trackingStore';

// ---------------------------------------------------------------------------------------------
// GPS sources
// ---------------------------------------------------------------------------------------------

let foregroundWatch: Location.LocationSubscription | null = null;

async function startForegroundWatch(): Promise<void> {
  if (foregroundWatch) return;
  foregroundWatch = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, timeInterval: getRecordIntervalMs(), distanceInterval: 0 },
    (location) => {
      ingestLocations([location]).catch((e: unknown) => console.error('Storing foreground fix failed:', e));
    },
    (reason) => console.warn('Foreground location watch failed:', reason)
  );
}

function stopForegroundWatch(): void {
  foregroundWatch?.remove();
  foregroundWatch = null;
}

/** Background tracking needs a development build and the "Allow all the time" permission. */
async function backgroundTrackingAllowed(): Promise<boolean> {
  if (!(await TaskManager.isAvailableAsync())) return false;
  if (!(await Location.isBackgroundLocationAvailableAsync())) return false;
  let permission = await Location.getBackgroundPermissionsAsync();
  if (!permission.granted && permission.canAskAgain) {
    permission = await Location.requestBackgroundPermissionsAsync();
  }
  return permission.granted;
}

async function backgroundTaskRunning(): Promise<boolean> {
  return (await TaskManager.isAvailableAsync()) && (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK));
}

async function startBackgroundTask(): Promise<boolean> {
  try {
    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: getRecordIntervalMs(),
      distanceInterval: 0.5,
      foregroundService: {
        notificationTitle: 'Recording your route',
        notificationBody: 'GPS is active in the background',
        killServiceOnDestroy: false,
      },
    });
    return true;
  } catch (e) {
    console.warn('Background tracking failed to start; continuing in the foreground only:', e);
    return false;
  }
}

async function requireForegroundPermission(): Promise<void> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new Error('Location permission was denied.');
}

/**
 * Starts the foreground watcher and, if background location is allowed, the background task.
 * Returns whether the background task runs. Without it, recording continues in the foreground only.
 */
async function startGps(): Promise<boolean> {
  try {
    await requireForegroundPermission();
    await startForegroundWatch();
    return (await backgroundTrackingAllowed()) && (await startBackgroundTask());
  } catch (e) {
    await stopGps().catch(() => undefined);
    throw e;
  }
}

async function stopGps(): Promise<void> {
  stopForegroundWatch();
  if (await backgroundTaskRunning()) await Location.stopLocationUpdatesAsync(LOCATION_TASK);
}

/**
 * Saves the time between recorded points. During a recording, both GPS sources restart with the
 * new interval. Returns the stored value after clamping.
 *
 * Restarting the background task stops and starts its foreground service. Android allows that
 * only while the app is in the foreground, which holds because the change comes from Settings.
 */
export async function setRecordInterval(ms: number): Promise<number> {
  const previous = getRecordIntervalMs();
  const value = saveRecordIntervalMs(ms);
  const { status, transition, backgroundEnabled } = getTrackingState();
  // Paused or idle: GPS reads the new value on the next start or resume. During a transition,
  // the transition itself starts or stops GPS.
  if (value === previous || status !== 'recording' || transition) return value;

  stopForegroundWatch();
  await startForegroundWatch();
  if (backgroundEnabled && (await backgroundTaskRunning())) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
    const restarted = await startBackgroundTask();
    if (!restarted) updateTrackingState({ backgroundEnabled: false });
  }
  return value;
}

// ---------------------------------------------------------------------------------------------
// Recording controls
// ---------------------------------------------------------------------------------------------

/** Runs one state change at a time; a second request while one is in progress is ignored. */
async function runTransition(transition: Transition, action: () => Promise<void>): Promise<void> {
  if (getTrackingState().transition) return;
  updateTrackingState({ transition });
  try {
    await action();
  } finally {
    updateTrackingState({ transition: null });
  }
}

/** Creates a recording and starts GPS. */
export function startRecording(): Promise<void> {
  return runTransition('starting', async () => {
    if (getTrackingState().status !== 'idle') return;
    // Ask before creating the row, so a denial does not leave an empty recording behind.
    await requireForegroundPermission();
    const activity = await createActivity();
    updateTrackingState({
      activityId: activity.id,
      startedAt: activity.started_at,
      lastSeq: 0,
      position: null,
    });
    try {
      const backgroundEnabled = await startGps();
      updateTrackingState({ status: 'recording', backgroundEnabled });
    } catch (e) {
      await deleteActivity(activity.id).catch(() => undefined);
      resetTrackingState();
      throw e;
    }
  });
}

/** Marks the recording as paused and stops GPS. Fixes that arrive late are dropped. */
export function pauseRecording(): Promise<void> {
  return runTransition('pausing', async () => {
    const { status, activityId } = getTrackingState();
    if (status !== 'recording' || !activityId) return;
    await setActivityPaused(activityId, true);
    updateTrackingState({ status: 'paused', backgroundEnabled: false });
    await stopGps();
  });
}

/** Marks the recording as recording again and restarts GPS. */
export function resumeRecording(): Promise<void> {
  return runTransition('resuming', async () => {
    const { status, activityId } = getTrackingState();
    if (status !== 'paused' || !activityId) return;
    await setActivityPaused(activityId, false);
    try {
      const backgroundEnabled = await startGps();
      updateTrackingState({ status: 'recording', backgroundEnabled });
    } catch (e) {
      await setActivityPaused(activityId, true).catch(() => undefined);
      throw e;
    }
  });
}

/** Stops GPS and finishes the recording. */
export function stopRecording(): Promise<void> {
  return runTransition('stopping', async () => {
    const { status, activityId } = getTrackingState();
    if (status === 'idle' || !activityId) return;
    await stopGps();
    await finishActivity(activityId);
    resetTrackingState();
  });
}

/**
 * Deletes a recording with all its points. If it is the active recording, GPS is stopped first.
 */
export async function deleteRecording(id: string): Promise<void> {
  if (getTrackingState().activityId !== id) {
    await deleteActivity(id);
    return;
  }
  if (getTrackingState().transition) throw new Error('The recording is changing state. Try again.');
  await runTransition('stopping', async () => {
    await stopGps();
    await deleteActivity(id);
    resetTrackingState();
  });
}

/**
 * Reconnects the screen to a recording that outlived the JS runtime. Call once on app start.
 *
 * - Recording with the background task still running: reattach and resume the foreground watcher.
 * - Recording without a running background task (the app was closed while recording in the
 *   foreground only, or it crashed): the recording has a gap, so it is marked as paused and the
 *   person decides whether to resume.
 * - Paused: show it as paused.
 * - No active recording: stop a background task that was left running.
 */
export function restoreRecording(): Promise<void> {
  return runTransition('restoring', async () => {
    if (getTrackingState().status !== 'idle') return;
    const activity = await getActiveActivity();
    const backgroundRunning = await backgroundTaskRunning();
    if (!activity) {
      if (backgroundRunning) await stopGps();
      return;
    }

    const newest = await getNewestPoint(activity.id);
    updateTrackingState({
      activityId: activity.id,
      startedAt: activity.started_at,
      lastSeq: activity.last_seq,
      position: newest && {
        recordedAt: newest.recorded_at,
        lat: newest.lat,
        lon: newest.lon,
        altM: newest.alt_m,
        accuracyM: newest.accuracy_m,
      },
    });

    if (activity.status === 'recording' && backgroundRunning) {
      await startForegroundWatch().catch((e: unknown) => console.warn('Foreground location watch failed:', e));
      updateTrackingState({ status: 'recording', backgroundEnabled: true });
      return;
    }
    if (backgroundRunning) await stopGps();
    if (activity.status === 'recording') await setActivityPaused(activity.id, true);
    updateTrackingState({ status: 'paused', backgroundEnabled: false });
  });
}
