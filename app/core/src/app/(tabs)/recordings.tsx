import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { StatusTag } from '../../components/StatusTag';
import { ThemedText } from '../../components/ThemedText';
import { listActivities, type ActivitySummary } from '../../db/activities';
import { useRecordingActions } from '../../hooks/useRecordingActions';
import { formatCount, formatDateTime, formatDuration, recordingName } from '../../lib/format';
import { useColors } from '../../theme';

function RecordingRow({ item, last, onLongPress }: { item: ActivitySummary; last: boolean; onLongPress: () => void }) {
  const c = useColors();
  const duration = item.ended_at != null ? formatDuration(item.ended_at - item.started_at) : 'In progress';
  const details = [
    // With a title, the start time moves to the second line.
    ...(item.title != null ? [formatDateTime(item.started_at, item.time_zone)] : []),
    duration,
    `${formatCount(item.point_count)} points`,
  ];
  return (
    <ListRow
      title={recordingName(item)}
      subtitle={details.join(' · ')}
      leading={
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: c.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="locate" color={c.text} size={18} />
        </View>
      }
      trailing={item.status !== 'finished' ? <StatusTag status={item.status} /> : undefined}
      accessibilityHint="Long press to rename or delete"
      onPress={() => router.push({ pathname: '/recording/[id]', params: { id: item.id } })}
      onLongPress={onLongPress}
      last={last}
    />
  );
}

export default function RecordingsScreen() {
  const c = useColors();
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

  const count = recordings?.length ?? 0;

  return (
    <View style={{ flex: 1 }}>
      <PageHeader
        title="Recordings"
        right={
          count > 0 ? (
            <ThemedText muted style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
              {formatCount(count)}
            </ThemedText>
          ) : undefined
        }
      />
      <FlatList
        data={recordings ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <RecordingRow item={item} last={index === count - 1} onLongPress={() => actions.showMenu(item)} />
        )}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.text} colors={[c.text]} />
        }
        ListEmptyComponent={
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ThemedText muted style={{ fontSize: 15 }}>
              {error ?? (recordings ? 'No recordings yet.' : 'Loading…')}
            </ThemedText>
          </View>
        }
      />
      {actions.dialog}
    </View>
  );
}
