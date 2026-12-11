import type * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { ingestLocations } from '../lib/ingest';

export const LOCATION_TASK = 'background-location-task';

// While the app process is alive, the task runs in the same JS runtime as the UI, so the fixes
// also reach the screen. In a headless run (app closed) they are only stored.
TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error(error.message);
    return;
  }
  if (!data?.locations?.length) return;
  try {
    await ingestLocations(data.locations);
  } catch (e) {
    console.error('Storing background fixes failed:', e);
  }
});
