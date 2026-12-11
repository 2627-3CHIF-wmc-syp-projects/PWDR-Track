/**
 * Display formatting. Dates and times are shown in the recording's own time zone (database
 * conventions, time), falling back to the phone's zone if the runtime does not know it.
 */

function format(ms: number, timeZone: string | undefined, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Date(ms).toLocaleString('en-GB', { ...options, timeZone });
  } catch {
    return new Date(ms).toLocaleString('en-GB', options);
  }
}

/** "Thu 11 Dec 2026, 10:32" */
export function formatDateTime(ms: number, timeZone?: string): string {
  return format(ms, timeZone, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** The recording's title, or its start time if it has none. */
export function recordingName(activity: { title: string | null; started_at: number; time_zone: string }): string {
  return activity.title ?? formatDateTime(activity.started_at, activity.time_zone);
}

/** "10:32:05" */
export function formatTime(ms: number, timeZone?: string): string {
  return format(ms, timeZone, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

/** "10:32:05.123" */
export function formatTimeMs(ms: number, timeZone?: string): string {
  return `${formatTime(ms, timeZone)}.${String(Math.floor(ms) % 1000).padStart(3, '0')}`;
}

/** "1:02:03" or "02:03" */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-GB');
}

/** Fixed decimals, or an en dash for a missing value. */
export function formatNumber(value: number | null, decimals: number): string {
  return value == null ? '–' : value.toFixed(decimals);
}
