import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

export const LOCATION_TASK = 'background-location-task';

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error(error.message);
    return;
  }
  const { locations } = data as { locations: Location.LocationObject[] };
  console.log('BG locations', locations);
});