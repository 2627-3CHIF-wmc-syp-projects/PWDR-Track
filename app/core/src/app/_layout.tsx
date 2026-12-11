import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getDatabase } from '../db/database';
import { restoreRecording } from '../lib/tracking';
import '../tasks/locationTask';
import { FONT_FAMILY, fontWeights, useColors, useScheme } from '../theme';

SplashScreen.preventAutoHideAsync();

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Opens and migrates the database, then reconnects to a recording that is still active. */
async function prepare(): Promise<void> {
  try {
    await getDatabase();
  } catch (e) {
    Alert.alert('Database', `The database could not be opened: ${errorMessage(e)}`);
    return;
  }
  try {
    await restoreRecording();
  } catch (e) {
    Alert.alert('Recording', `The active recording could not be restored: ${errorMessage(e)}`);
  }
}

export default function RootLayout() {
  const c = useColors();
  const scheme = useScheme();
  const [prepared, setPrepared] = useState(false);
  // A single variable font file: weight and style stay undeclared so every fontWeight maps onto the wght axis.
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: FONT_FAMILY,
      fontDefinitions: [{ path: require('../../assets/fonts/LeagueSpartan-Variable.ttf') }],
    },
  ]);
  const ready = prepared && (fontsLoaded || fontError != null);

  useEffect(() => {
    prepare().finally(() => setPrepared(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          // Sub screens: back chevron and a centered title, no back label.
          headerStyle: { backgroundColor: c.background },
          headerTintColor: c.text,
          headerTitleAlign: 'center',
          headerTitleStyle: { fontFamily: FONT_FAMILY, fontWeight: fontWeights.regular, fontSize: 17 },
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.background },
          // A short cross-fade replaces the platform slide transition.
          animation: 'fade',
          animationDuration: 150,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="recording/[id]" options={{ title: 'Recording' }} />
        <Stack.Screen name="map/[id]" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
