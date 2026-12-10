import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

export const LOCATION_TASK = 'background-location-task';

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error(error.message);
    return;
  }
  const locations = data?.locations;
  if (!locations?.length) return;
  console.log('BG locations', locations);
});
