import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { StatusTag } from '../../components/StatusTag';
import { ThemedText } from '../../components/ThemedText';
import { listActivities, type ActivitySummary } from '../../db/activities';
import { useRecordingActions } from '../../hooks/useRecordingActions';
import { formatCount, formatDateTime, formatDuration, recordingName } from '../../lib/format';
import { useColors } from '../../theme';

function RecordingRow({ item, onLongPress }: { item: ActivitySummary; onLongPress: () => void }) {
  const c = useColors();
  const duration = item.ended_at != null ? formatDuration(item.ended_at - item.started_at) : 'In progress';
  const details = [
    // With a title, the start time moves to the second line.
    ...(item.title != null ? [formatDateTime(item.started_at, item.time_zone)] : []),
    duration,
    `${formatCount(item.point_count)} points`,
  ];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Long press to rename or delete"
      onPress={() => router.push({ pathname: '/recording/[id]', params: { id: item.id } })}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? c.surface2 : c.surface,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 4,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <ThemedText weight="regular" numberOfLines={1} style={{ fontSize: 17, flexShrink: 1 }}>
          {recordingName(item)}
        </ThemedText>
        {item.status !== 'finished' && <StatusTag status={item.status} />}
      </View>
      <ThemedText muted style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
        {details.join(' · ')}
      </ThemedText>
    </Pressable>
  );
}

export default function RecordingsScreen() {
  const [recordings, setRecordings] = useState<ActivitySummary[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRecordings(await listActivities());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const actions = useRecordingActions({ onRenamed: load, onDeleted: load });

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return (
    <>
      <FlatList
        data={recordings ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RecordingRow item={item} onLongPress={() => actions.showMenu(item)} />}
        contentContainerStyle={{ padding: 16, gap: 8, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ThemedText muted style={{ fontSize: 15 }}>
              {error ?? (recordings ? 'No recordings yet.' : 'Loading…')}
            </ThemedText>
          </View>
        }
      />
      {actions.dialog}
    </>
  );
}
