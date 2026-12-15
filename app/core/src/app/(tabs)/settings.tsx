import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Platform, ScrollView, TextInput, View } from 'react-native';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { SectionLabel } from '../../components/SectionLabel';
import { SegmentedControl } from '../../components/SegmentedControl';
import { ThemedText } from '../../components/ThemedText';
import { formatCount } from '../../lib/format';
import { setRecordInterval } from '../../lib/tracking';
import {
  RECORD_INTERVAL_MAX_MS,
  RECORD_INTERVAL_MIN_MS,
  useRecordIntervalMs,
} from '../../lib/recordingSettings';
import {
  FONT_FAMILY,
  fontWeights,
  radii,
  setThemePreference,
  useColors,
  useThemePreference,
  type ThemePreference,
} from '../../theme';

const THEME_OPTIONS: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/**
 * The time between recorded points. The draft is applied on submit or blur; an empty or invalid
 * entry reverts to the saved value, and an entry out of range is clamped.
 */
function RecordIntervalField() {
  const c = useColors();
  const saved = useRecordIntervalMs();
  const [draft, setDraft] = useState<string | null>(null);

  const apply = () => {
    if (draft == null) return;
    const ms = Number(draft);
    setDraft(null);
    if (draft.trim() === '' || !Number.isFinite(ms)) return;
    setRecordInterval(ms).catch((e: unknown) =>
      Alert.alert('Recording interval', e instanceof Error ? e.message : String(e))
    );
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: c.surface,
        borderColor: c.outline,
        borderWidth: 1,
        borderRadius: radii.field,
        paddingHorizontal: 14,
      }}
    >
      <TextInput
        accessibilityLabel="Recording interval in milliseconds"
        value={draft ?? String(saved)}
        onChangeText={(text) => setDraft(text.replace(/[^0-9]/g, ''))}
        onSubmitEditing={apply}
        onBlur={apply}
        keyboardType="number-pad"
        returnKeyType="done"
        maxLength={5}
        style={{
          flex: 1,
          fontFamily: FONT_FAMILY,
          fontWeight: fontWeights.light,
          fontSize: 17,
          color: c.text,
          paddingVertical: 12,
          fontVariant: ['tabular-nums'],
        }}
      />
      <ThemedText muted style={{ fontSize: 15 }}>
        ms
      </ThemedText>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useThemePreference();

  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Settings" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 28 }}
      >
        <View style={{ gap: 10 }}>
          <SectionLabel>Recording interval</SectionLabel>
          <RecordIntervalField />
          <ThemedText muted style={{ fontSize: 13 }}>
            Time between recorded points, {formatCount(RECORD_INTERVAL_MIN_MS)} to{' '}
            {formatCount(RECORD_INTERVAL_MAX_MS)} ms. A change applies immediately, also during a
            recording. Most phones deliver at most one GPS fix per second.
          </ThemedText>
        </View>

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
