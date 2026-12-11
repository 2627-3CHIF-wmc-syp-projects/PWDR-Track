import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { LOCATION_TASK } from '../tasks/locationTask';
import { getTrackingState, recordLocations, updateTrackingState } from './trackingStore';

const FOREGROUND_FIX_INTERVAL_MS = 1000;
const BACKGROUND_FIX_INTERVAL_MS = 500;

let foregroundWatch: Location.LocationSubscription | null = null;

async function startForegroundWatch(): Promise<void> {
  if (foregroundWatch) return;
  foregroundWatch = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, timeInterval: FOREGROUND_FIX_INTERVAL_MS, distanceInterval: 0 },
    (location) => recordLocations([location]),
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
      timeInterval: BACKGROUND_FIX_INTERVAL_MS,
      distanceInterval: 0.5,
      foregroundService: {
        notificationTitle: 'Tracking your route',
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

async function stopAll(): Promise<void> {
  stopForegroundWatch();
  if (await backgroundTaskRunning()) await Location.stopLocationUpdatesAsync(LOCATION_TASK);
}

/**
 * Starts the foreground watcher and, if background location is allowed, the background task.
 * Without background permission, tracking continues in the foreground only.
 */
export async function startTracking(): Promise<void> {
  if (getTrackingState().status !== 'idle') return;
  updateTrackingState({ status: 'starting', location: null });
  try {
    const foreground = await Location.requestForegroundPermissionsAsync();
    if (!foreground.granted) throw new Error('Location permission was denied.');

    await startForegroundWatch();
    const backgroundEnabled = (await backgroundTrackingAllowed()) && (await startBackgroundTask());
    updateTrackingState({ status: 'tracking', backgroundEnabled });
  } catch (e) {
    await stopAll().catch(() => undefined);
    updateTrackingState({ status: 'idle', backgroundEnabled: false });
    throw e;
  }
}

export async function stopTracking(): Promise<void> {
  if (getTrackingState().status !== 'tracking') return;
  updateTrackingState({ status: 'stopping' });
  try {
    await stopAll();
  } finally {
    updateTrackingState({ status: 'idle', backgroundEnabled: false });
  }
}

/**
 * Reattaches to a background task that survived an app restart and resumes the foreground watcher.
 * Call once when the tracking screen mounts.
 */
export async function restoreTracking(): Promise<void> {
  if (getTrackingState().status !== 'idle') return;
  updateTrackingState({ status: 'starting' });
  try {
    if (!(await backgroundTaskRunning())) {
      updateTrackingState({ status: 'idle' });
      return;
    }
    await startForegroundWatch().catch((e) => console.warn('Foreground location watch failed:', e));
    updateTrackingState({ status: 'tracking', backgroundEnabled: true });
  } catch (e) {
    updateTrackingState({ status: 'idle' });
    throw e;
  }
}
