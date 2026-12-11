import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { ThemedText } from '../components/ThemedText';
import { startTracking, stopTracking } from '../lib/tracking';
import { useColors } from '../theme';

function run(action: () => Promise<void>) {
  action().catch((e: unknown) => Alert.alert('Tracking', e instanceof Error ? e.message : String(e)));
}

export default function Home() {
  const c = useColors();
  const [loc, setLoc] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    let cancelled = false;
    let sub: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || cancelled) return;
      const s = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 5 },
        setLoc
      );
      if (cancelled) s.remove();
      else sub = s;
    })().catch((e) => console.warn('watchPosition failed', e));
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: c.background }}>
      <ThemedText muted style={{ fontSize: 17, marginBottom: 12 }}>
        {loc ? `${loc.coords.latitude}, ${loc.coords.longitude}` : 'Waiting…'}
      </ThemedText>
      <PrimaryButton title="Start background tracking" onPress={() => run(startTracking)} />
      <PrimaryButton title="Stop tracking" onPress={() => run(stopTracking)} />
    </View>
  );
}
