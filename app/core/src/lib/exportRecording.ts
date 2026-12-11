import { Directory } from 'expo-file-system';
import { getActivity, getPoints } from '../db/activities';

const FORMAT = 'pwdr-track-recording';
const FORMAT_VERSION = 1;

function isPickerCancelled(e: unknown): boolean {
  return e instanceof Error && /cancel/i.test(e.message);
}

/**
 * Writes a recording and all its points as JSON into a folder the person picks (Android Storage
 * Access Framework). Rows are exported exactly as stored: times are milliseconds since the Unix
 * epoch, units are SI.
 *
 * Returns the file name, or `null` if the person cancelled the folder picker.
 */
export async function exportRecordingJson(activityId: string): Promise<string | null> {
  const activity = await getActivity(activityId);
  if (!activity) throw new Error('The recording no longer exists.');
  const points = await getPoints(activityId);
  const json = JSON.stringify(
    { format: FORMAT, format_version: FORMAT_VERSION, exported_at: Date.now(), activity, points },
    null,
    2
  );

  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (e) {
    if (isPickerCancelled(e)) return null;
    throw e;
  }
  const file = directory.createFile(`pwdr-track-${activity.id}.json`, 'application/json');
  await file.write(json);
  return file.name;
}
