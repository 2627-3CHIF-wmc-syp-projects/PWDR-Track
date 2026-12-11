import { View } from 'react-native';
import type { ActivityStatus } from '../db/schema';
import { radii, useColors } from '../theme';
import { ThemedText } from './ThemedText';

const LABELS: Record<ActivityStatus, string> = {
  recording: 'Recording',
  paused: 'Paused',
  finished: 'Finished',
};

/** Colored dot plus a label in the text color, so the label stays readable. */
export function StatusTag({ status }: { status: ActivityStatus }) {
  const c = useColors();
  const dot = status === 'recording' ? c.danger : status === 'paused' ? c.warning : c.good;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: c.hairline,
        backgroundColor: c.background,
      }}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} />
      <ThemedText weight="regular" style={{ fontSize: 13 }}>
        {LABELS[status]}
      </ThemedText>
    </View>
  );
}
