import Constants from 'expo-constants';
import { Platform, ScrollView, View } from 'react-native';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { SectionLabel } from '../../components/SectionLabel';
import { SegmentedControl } from '../../components/SegmentedControl';
import { ThemedText } from '../../components/ThemedText';
import { setThemePreference, useThemePreference, type ThemePreference } from '../../theme';

const THEME_OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const theme = useThemePreference();

  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Settings" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 28 }}>
        <View style={{ gap: 10 }}>
          <SectionLabel>Theme</SectionLabel>
          <SegmentedControl
            accessibilityLabel="Theme"
            options={THEME_OPTIONS}
            value={theme}
            onChange={setThemePreference}
          />
          <ThemedText muted style={{ fontSize: 13 }}>
            System follows the light or dark mode of the phone.
          </ThemedText>
        </View>

        <View>
          <SectionLabel>About</SectionLabel>
          <ListRow title="Version" subtitle={Constants.expoConfig?.version ?? 'Unknown'} />
          <ListRow title="Platform" subtitle={`${Platform.OS} ${Platform.Version}`} last />
        </View>
      </ScrollView>
    </View>
  );
}
