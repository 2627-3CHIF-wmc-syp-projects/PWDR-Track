import type { LocationObject } from 'expo-location';
import { useEffect } from 'react';
import { Alert, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { ThemedText } from '../components/ThemedText';
import { useThrottled, useTracking } from '../hooks/useTracking';
import { restoreTracking, startTracking, stopTracking } from '../lib/tracking';
import type { TrackingState } from '../lib/trackingStore';
import { useColors } from '../theme';

const SCREEN_REFRESH_MS = 1000;

function run(action: () => Promise<void>) {
  action().catch((e: unknown) => Alert.alert('Tracking', e instanceof Error ? e.message : String(e)));
}

function statusText({ status, backgroundEnabled }: TrackingState): string {
  switch (status) {
    case 'idle':
      return 'Not tracking';
    case 'starting':
      return 'Starting…';
    case 'stopping':
      return 'Stopping…';
    case 'tracking':
      return backgroundEnabled ? 'Tracking in foreground and background' : 'Tracking in foreground only';
  }
}

function locationText(location: LocationObject | null, tracking: boolean): string {
  if (!location) return tracking ? 'Waiting for GPS fix…' : '—';
  const { latitude, longitude, accuracy } = location.coords;
  const accuracyText = accuracy != null ? `  ±${Math.round(accuracy)} m` : '';
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}${accuracyText}`;
}

export default function Home() {
  const c = useColors();
  const tracking = useTracking();
  const location = useThrottled(tracking.location, SCREEN_REFRESH_MS);
  const active = tracking.status === 'tracking' || tracking.status === 'stopping';
  const busy = tracking.status === 'starting' || tracking.status === 'stopping';

  useEffect(() => {
    run(restoreTracking);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: c.background }}>
      <ThemedText muted style={{ fontSize: 15 }}>
        {statusText(tracking)}
      </ThemedText>
      <ThemedText style={{ fontSize: 17, fontVariant: ['tabular-nums'] }}>{locationText(location, active)}</ThemedText>
      <ThemedText muted style={{ fontSize: 15, marginBottom: 12, fontVariant: ['tabular-nums'] }}>
        {location ? `Last fix ${new Date(location.timestamp).toLocaleTimeString()}` : ' '}
      </ThemedText>
      <PrimaryButton
        title={active ? 'Stop tracking' : 'Start tracking'}
        disabled={busy}
        onPress={() => run(active ? stopTracking : startTracking)}
      />
    </View>
  );
}
