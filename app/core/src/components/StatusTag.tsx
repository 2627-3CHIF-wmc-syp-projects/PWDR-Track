import { View } from 'react-native';
import type { ActivityStatus } from '../db/schema';
import { useColors } from '../theme';
import { ThemedText } from './ThemedText';

const LABELS: Record<ActivityStatus, string> = {
  recording: 'Recording',
  paused: 'Paused',
  finished: 'Finished',
};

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
        borderRadius: 999,
        backgroundColor: c.surface2,
      }}
    >
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} />
      <ThemedText weight="regular" style={{ fontSize: 13 }}>
        {LABELS[status]}
      </ThemedText>
    </View>
  );
}
