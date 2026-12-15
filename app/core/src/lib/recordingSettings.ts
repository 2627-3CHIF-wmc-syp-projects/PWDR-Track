import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';

/**
 * The time between recorded points, chosen in Settings. Stored in the key-value store of
 * expo-sqlite, which reads synchronously, so the GPS sources can read it without awaiting.
 */
export const RECORD_INTERVAL_DEFAULT_MS = 1000;
export const RECORD_INTERVAL_MIN_MS = 100;
export const RECORD_INTERVAL_MAX_MS = 60_000;

const STORAGE_KEY = 'record_interval_ms';

/** Rounds to whole milliseconds and clamps to the allowed range; `null` for non-numbers. */
export function normalizeRecordInterval(value: number): number | null {
  if (!Number.isFinite(value)) return null;
  return Math.min(RECORD_INTERVAL_MAX_MS, Math.max(RECORD_INTERVAL_MIN_MS, Math.round(value)));
}

function readStored(): number {
  try {
    const value = Storage.getItemSync(STORAGE_KEY);
    return (value != null && normalizeRecordInterval(Number(value))) || RECORD_INTERVAL_DEFAULT_MS;
  } catch {
    return RECORD_INTERVAL_DEFAULT_MS;
  }
}

let intervalMs = readStored();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRecordIntervalMs(): number {
  return intervalMs;
}

/** Saves the interval. Returns the stored value after clamping, or the old value if invalid. */
export function saveRecordIntervalMs(next: number): number {
  const value = normalizeRecordInterval(next);
  if (value == null || value === intervalMs) return intervalMs;
  intervalMs = value;
  try {
    Storage.setItemSync(STORAGE_KEY, String(value));
  } catch {
    // The value still applies for this session.
  }
  listeners.forEach((listener) => listener());
  return value;
}

export function useRecordIntervalMs(): number {
  return useSyncExternalStore(subscribe, getRecordIntervalMs, getRecordIntervalMs);
}
