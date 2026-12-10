import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { LOCATION_TASK } from '../tasks/locationTask';

export async function startTracking() {
  if (!(await TaskManager.isAvailableAsync())) {
    console.warn('Background tasks unavailable (are you in Expo Go?)');
    return;
  }
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return;

  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== 'granted') return;

  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 100, // ms, Android
    distanceInterval: 1, // meters
    foregroundService: {
      notificationTitle: 'Tracking your route',
      notificationBody: 'GPS is active in the background',
      killServiceOnDestroy: false,
    },
  });
}

export async function stopTracking() {
  if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
}
