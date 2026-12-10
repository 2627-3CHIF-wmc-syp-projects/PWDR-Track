import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { LOCATION_TASK } from '../tasks/locationTask';

const FIX_INTERVAL_MS = 500;

export async function startTracking(): Promise<void> {
  if (!(await TaskManager.isAvailableAsync())) {
    throw new Error('Background tasks are unavailable. Use a development build, not Expo Go.');
  }
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') throw new Error('Location permission was denied.');

  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== 'granted') throw new Error('Background location ("Allow all the time") was denied.');

  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: FIX_INTERVAL_MS,
    distanceInterval: 0.5,
    foregroundService: {
      notificationTitle: 'Tracking your route',
      notificationBody: 'GPS is active in the background',
      killServiceOnDestroy: false,
    },
  });
}

export async function stopTracking(): Promise<void> {
  if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
}
