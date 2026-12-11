import { Tabs } from 'expo-router/js-tabs';
import { Dock } from '../../components/Dock';
import type { IconName } from '../../components/Icon';
import { useColors } from '../../theme';

const DOCK_ICONS: Record<string, IconName> = {
  index: 'record',
  recordings: 'list',
  settings: 'settings',
};

/** The dock: switches between recording, the list of recordings and settings. */
export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      tabBar={(props) => <Dock {...props} icons={DOCK_ICONS} />}
      screenOptions={{
        // Each root screen draws its own large title (PageHeader).
        headerShown: false,
        animation: 'none',
        sceneStyle: { backgroundColor: c.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Record' }} />
      <Tabs.Screen name="recordings" options={{ title: 'Recordings' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
