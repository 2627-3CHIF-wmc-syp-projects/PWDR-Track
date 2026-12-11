import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getTrackingState, subscribeTracking, type TrackingState } from '../lib/trackingStore';

export function useTracking(): TrackingState {
  return useSyncExternalStore(subscribeTracking, getTrackingState);
}

/**
 * Returns `value`, updated at most once per `intervalMs`. The trailing update always delivers
 * the newest value, so nothing is lost between ticks.
 */
export function useThrottled<T>(value: T, intervalMs: number): T {
  const [shown, setShown] = useState(value);
  const lastShownAt = useRef(0);

  useEffect(() => {
    const wait = Math.max(0, lastShownAt.current + intervalMs - Date.now());
    const id = setTimeout(() => {
      lastShownAt.current = Date.now();
      setShown(value);
    }, wait);
    return () => clearTimeout(id);
  }, [value, intervalMs]);

  return shown;
}
