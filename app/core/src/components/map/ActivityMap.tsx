import { useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useLastKnownPosition } from '../../hooks/useLastKnownPosition';
import { useThrottled, useTracking } from '../../hooks/useTracking';
import { useTrackPoints } from '../../hooks/useTrackPoints';
import { trackSegments, type LngLat } from '../../lib/track';
import { TrackMap } from './mapAvailability';
import { MapUnavailable } from './MapUnavailable';
import type { MapInsets } from './TrackMap';

/** How often the live line is redrawn. The position dot moves every second. */
const TRACK_REFRESH_MS = 2000;
const POSITION_REFRESH_MS = 1000;

type Props = {
  /**
   * The recording to show. If it is the active recording, the map follows the live position and
   * extends the line as points are stored. `null` shows the phone's last known position.
   */
  activityId: string | null;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  insets?: MapInsets;
  style?: StyleProp<ViewStyle>;
};

export function ActivityMap({ activityId, fullscreen, onToggleFullscreen, insets, style }: Props) {
  const tracking = useTracking();
  const live = activityId != null && tracking.activityId === activityId;
  const version = useThrottled(live ? tracking.lastSeq : 0, TRACK_REFRESH_MS);
  const points = useTrackPoints(activityId, version);
  const segments = useMemo(() => trackSegments(points), [points]);

  const position = useThrottled(tracking.position, POSITION_REFRESH_MS);
  const lastKnown = useLastKnownPosition(activityId == null);
  const lng = live ? position?.lon : lastKnown?.[0];
  const lat = live ? position?.lat : lastKnown?.[1];
  const current = useMemo<LngLat | null>(() => (lng != null && lat != null ? [lng, lat] : null), [lng, lat]);

  if (!TrackMap) {
    return (
      <MapUnavailable fullscreen={fullscreen} onToggleFullscreen={onToggleFullscreen} insets={insets} style={style} />
    );
  }

  return (
    <TrackMap
      segments={segments}
      current={current}
      mode={live || activityId == null ? 'follow' : 'fit'}
      fullscreen={fullscreen}
      onToggleFullscreen={onToggleFullscreen}
      insets={insets}
      style={style}
    />
  );
}
