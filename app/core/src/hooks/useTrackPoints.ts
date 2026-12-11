import { useEffect, useRef, useState } from 'react';
import { getTrackPoints, type TrackPoint } from '../db/activities';

const EMPTY: TrackPoint[] = [];

/**
 * The points of a recording for the map. Loads all points once, then only the new ones each time
 * `version` changes; pass the recording's `lastSeq` while it is live, or a constant otherwise.
 */
export function useTrackPoints(activityId: string | null, version: number): TrackPoint[] {
  const [track, setTrack] = useState<{ id: string | null; points: TrackPoint[] }>({ id: null, points: EMPTY });
  // The newest loaded `seq` per recording, so overlapping loads never append a point twice.
  const loaded = useRef<{ id: string | null; seq: number }>({ id: null, seq: 0 });

  useEffect(() => {
    if (!activityId) return;
    if (loaded.current.id !== activityId) loaded.current = { id: activityId, seq: 0 };
    getTrackPoints(activityId, loaded.current.seq)
      .then((rows) => {
        if (loaded.current.id !== activityId) return;
        const fresh = rows.filter((row) => row.seq > loaded.current.seq);
        if (!fresh.length) {
          // Still mark the recording as loaded, so an empty recording does not keep stale points.
          setTrack((prev) => (prev.id === activityId ? prev : { id: activityId, points: EMPTY }));
          return;
        }
        loaded.current.seq = fresh[fresh.length - 1].seq;
        setTrack((prev) => ({
          id: activityId,
          points: prev.id === activityId ? [...prev.points, ...fresh] : fresh,
        }));
      })
      .catch((e: unknown) => console.warn('Loading track points failed:', e));
  }, [activityId, version]);

  return track.id === activityId ? track.points : EMPTY;
}
