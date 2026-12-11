import type * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { recordLocations } from '../lib/trackingStore';

export const LOCATION_TASK = 'background-location-task';

// While the app process is alive, the task runs in the same JS runtime as the UI, so the fixes
// reach the screen. In a headless run (app closed) the store has no listeners.
TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error(error.message);
    return;
  }
  if (data?.locations?.length) recordLocations(data.locations);
});
