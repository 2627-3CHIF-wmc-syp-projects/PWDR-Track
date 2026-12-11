import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import '../tasks/locationTask';
import { FONT_FAMILY, fontWeights, useColors } from '../theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const c = useColors();
  // A single variable font file: weight and style stay undeclared so every fontWeight maps onto the wght axis.
  const [loaded, error] = useFonts([
    {
      fontFamily: FONT_FAMILY,
      fontDefinitions: [{ path: require('../../assets/fonts/LeagueSpartan-Variable.ttf') }],
    },
  ]);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.background },
          headerTintColor: c.text,
          headerTitleStyle: { fontFamily: FONT_FAMILY, fontWeight: fontWeights.medium },
          contentStyle: { backgroundColor: c.background },
        }}
      />
    </>
  );
}
