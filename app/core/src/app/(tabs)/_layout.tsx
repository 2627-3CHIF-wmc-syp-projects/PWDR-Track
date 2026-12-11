import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { FONT_FAMILY, fontWeights, useColors } from '../../theme';

function tabIcon(name: SymbolViewProps['name']) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <SymbolView name={name} tintColor={color} size={size} />;
  };
}

/** The dock: switches between the record screen and the list of recordings. */
export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: c.background },
        headerTintColor: c.text,
        headerTitleStyle: { fontFamily: FONT_FAMILY, fontWeight: fontWeights.medium },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: c.background },
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.hairline },
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.outline,
        tabBarLabelStyle: { fontFamily: FONT_FAMILY, fontWeight: fontWeights.regular, fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Record',
          tabBarIcon: tabIcon({ ios: 'record.circle', android: 'radio_button_checked', web: 'radio_button_checked' }),
        }}
      />
      <Tabs.Screen
        name="recordings"
        options={{
          title: 'Recordings',
          tabBarIcon: tabIcon({ ios: 'list.bullet', android: 'format_list_bulleted', web: 'format_list_bulleted' }),
        }}
      />
    </Tabs>
  );
}
