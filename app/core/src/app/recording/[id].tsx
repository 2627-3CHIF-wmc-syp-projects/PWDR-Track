import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { Button } from '../../components/Button';
import { StatTile } from '../../components/StatTile';
import { StatusTag } from '../../components/StatusTag';
import { ThemedText } from '../../components/ThemedText';
import { getActivity, getPoints } from '../../db/activities';
import type { ActivityRow, LocationPointRow } from '../../db/schema';
import { useRecordingActions } from '../../hooks/useRecordingActions';
import { exportRecordingJson } from '../../lib/exportRecording';
import {
  formatCount,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatTimeMs,
  recordingName,
} from '../../lib/format';
import { useColors } from '../../theme';

const ROW_HEIGHT = 32;

type Column = {
  /** The database column, used as the header so the table matches the JSON export. */
  title: string;
  width: number;
  value: (point: LocationPointRow, timeZone: string) => string;
};

const COLUMNS: readonly Column[] = [
  { title: 'seq', width: 64, value: (p) => String(p.seq) },
  { title: 'recorded_at', width: 112, value: (p, tz) => formatTimeMs(p.recorded_at, tz) },
  { title: 'lat', width: 104, value: (p) => p.lat.toFixed(7) },
  { title: 'lon', width: 104, value: (p) => p.lon.toFixed(7) },
  { title: 'alt_m', width: 72, value: (p) => formatNumber(p.alt_m, 1) },
  { title: 'accuracy_m', width: 96, value: (p) => formatNumber(p.accuracy_m, 1) },
  { title: 'alt_accuracy_m', width: 120, value: (p) => formatNumber(p.alt_accuracy_m, 1) },
  { title: 'speed_mps', width: 96, value: (p) => formatNumber(p.speed_mps, 2) },
];
const TABLE_WIDTH = COLUMNS.reduce((sum, column) => sum + column.width, 0);

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <ThemedText muted style={{ fontSize: 14, width: 84 }}>
        {label}
      </ThemedText>
      <ThemedText selectable style={{ fontSize: 14, flex: 1, fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
    </View>
  );
}

function Summary({ activity, pointCount }: { activity: ActivityRow; pointCount: number }) {
  const tz = activity.time_zone;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <ThemedText style={{ fontSize: 24, flexShrink: 1 }}>{recordingName(activity)}</ThemedText>
        <StatusTag status={activity.status} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile
          accent
          label="Duration"
          icon="time"
          value={activity.ended_at != null ? formatDuration(activity.ended_at - activity.started_at) : 'Live'}
          style={{ flex: 1 }}
        />
        <StatTile label="Points" value={formatCount(pointCount)} style={{ flex: 1 }} />
      </View>
      <View style={{ gap: 4 }}>
        <Field label="Started" value={formatDateTime(activity.started_at, tz)} />
        <Field label="Ended" value={activity.ended_at != null ? formatDateTime(activity.ended_at, tz) : '–'} />
        <Field label="last_seq" value={String(activity.last_seq)} />
        <Field label="Time zone" value={tz} />
        <Field label="ID" value={activity.id} />
      </View>
    </View>
  );
}

function TableRow({ point, index, timeZone }: { point: LocationPointRow; index: number; timeZone: string }) {
  const c = useColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        height: ROW_HEIGHT,
        alignItems: 'center',
        backgroundColor: index % 2 ? c.surface : c.background,
      }}
    >
      {COLUMNS.map((column) => (
        <ThemedText
          key={column.title}
          numberOfLines={1}
          style={{ width: column.width, paddingHorizontal: 8, fontSize: 13, fontVariant: ['tabular-nums'] }}
        >
          {column.value(point, timeZone)}
        </ThemedText>
      ))}
    </View>
  );
}

export default function RecordingScreen() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activity, setActivity] = useState<ActivityRow | null>(null);
  const [points, setPoints] = useState<LocationPointRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [tableHeight, setTableHeight] = useState(0);

  const load = useCallback(async () => {
    try {
      const [nextActivity, nextPoints] = await Promise.all([getActivity(id), getPoints(id)]);
      setActivity(nextActivity);
      setPoints(nextPoints);
    } catch (e) {
      Alert.alert('Recording', e instanceof Error ? e.message : String(e));
    } finally {
      setLoaded(true);
    }
  }, [id]);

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

  const actions = useRecordingActions({ onRenamed: load, onDeleted: () => router.back() });

  const exportJson = useCallback(async () => {
    setExporting(true);
    try {
      const name = await exportRecordingJson(id);
      if (name) Alert.alert('Export', `Saved ${name}.`);
    } catch (e) {
      Alert.alert('Export failed', e instanceof Error ? e.message : String(e));
    } finally {
      setExporting(false);
    }
  }, [id]);

  if (!activity) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText muted style={{ fontSize: 15 }}>
          {loaded ? 'This recording does not exist.' : 'Loading…'}
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: recordingName(activity) }} />
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 18 }}>
        <Summary activity={activity} pointCount={points.length} />
        <View style={{ gap: 10 }}>
          <Button
            title={exporting ? 'Exporting…' : 'Export JSON'}
            icon="download"
            disabled={exporting}
            onPress={exportJson}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Rename"
              variant="secondary"
              icon="edit"
              onPress={() => actions.rename(activity)}
              style={{ flex: 1 }}
            />
            <Button
              title="Delete"
              variant="danger"
              icon="trash"
              onPress={() => actions.confirmDelete(activity)}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
      {actions.dialog}

      {/* The table scrolls horizontally as a whole; the rows scroll vertically under a fixed header. */}
      {/* A horizontal ScrollView does not pass its height down, so it is measured and set explicitly. */}
      <ScrollView horizontal style={{ flex: 1 }} onLayout={(e) => setTableHeight(e.nativeEvent.layout.height)}>
        <View style={{ width: TABLE_WIDTH, height: tableHeight }}>
          <View
            style={{
              flexDirection: 'row',
              height: ROW_HEIGHT,
              alignItems: 'center',
              borderBottomWidth: 1,
              borderColor: c.hairline,
            }}
          >
            {COLUMNS.map((column) => (
              <ThemedText
                key={column.title}
                weight="medium"
                numberOfLines={1}
                style={{ width: column.width, paddingHorizontal: 8, fontSize: 13 }}
              >
                {column.title}
              </ThemedText>
            ))}
          </View>
          <FlatList
            data={points}
            keyExtractor={(point) => String(point.seq)}
            renderItem={({ item, index }) => <TableRow point={item} index={index} timeZone={activity.time_zone} />}
            getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
            initialNumToRender={30}
            windowSize={11}
            style={{ flex: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.text} colors={[c.text]} />
            }
            ListEmptyComponent={
              <ThemedText muted style={{ fontSize: 15, padding: 16 }}>
                No points stored.
              </ThemedText>
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}
