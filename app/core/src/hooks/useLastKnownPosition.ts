import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import type { LngLat } from '../lib/track';

/** Cached fixes older than this are not shown. */
const MAX_AGE_MS = 30 * 60 * 1000;

/**
 * The phone's last known position while `enabled`, for the map before a recording starts. Uses
 * the cached fix only: it does not start GPS and does not ask for permission.
 */
export function useLastKnownPosition(enabled: boolean): LngLat | null {
  const [position, setPosition] = useState<LngLat | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    (async () => {
      const permission = await Location.getForegroundPermissionsAsync();
      if (!permission.granted) return;
      const location = await Location.getLastKnownPositionAsync({ maxAge: MAX_AGE_MS });
      if (!cancelled && location) setPosition([location.coords.longitude, location.coords.latitude]);
    })().catch((e: unknown) => console.warn('Reading the last known position failed:', e));
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return enabled ? position : null;
}
