import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';
import { startTracking, stopTracking } from '../lib/tracking';

export default function Home() {
  const [loc, setLoc] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 3000, distanceInterval: 5 },
        setLoc
      );
    })();
    return () => sub?.remove();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{loc ? `${loc.coords.latitude}, ${loc.coords.longitude}` : 'Waiting…'}</Text>
      <Button title="Start background tracking" onPress={startTracking} />
      <Button title="Stop tracking" onPress={stopTracking} />

    </View>
  );
}
