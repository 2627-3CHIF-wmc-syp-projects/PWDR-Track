import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '../../components/Button';
import { ThemedText } from '../../components/ThemedText';
import { useThrottled, useTracking } from '../../hooks/useTracking';
import { formatCount, formatDuration, formatTime } from '../../lib/format';
import { pauseRecording, resumeRecording, startRecording, stopRecording } from '../../lib/tracking';
import type { LivePosition, TrackingState } from '../../lib/trackingStore';
import { useColors } from '../../theme';

const SCREEN_REFRESH_MS = 1000;

function run(action: () => Promise<void>) {
  action().catch((e: unknown) => Alert.alert('Recording', e instanceof Error ? e.message : String(e)));
}

function confirmStop() {
  Alert.alert('Stop recording?', 'The recording is finished and cannot be resumed.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Stop', style: 'destructive', onPress: () => run(stopRecording) },
  ]);
}

function statusText({ status, transition }: TrackingState): string {
  switch (transition) {
    case 'restoring':
      return 'Loading…';
    case 'starting':
      return 'Starting…';
    case 'pausing':
      return 'Pausing…';
    case 'resuming':
      return 'Resuming…';
    case 'stopping':
      return 'Stopping…';
  }
  switch (status) {
    case 'idle':
      return 'Ready to record';
    case 'recording':
      return 'Recording';
    case 'paused':
      return 'Paused';
  }
}

function sourceText({ status, backgroundEnabled }: TrackingState): string {
  if (status !== 'recording') return ' ';
  return backgroundEnabled ? 'GPS in foreground and background' : 'GPS in foreground only';
}

function positionText(position: LivePosition | null, waiting: boolean): string {
  if (!position) return waiting ? 'Waiting for GPS fix…' : '–';
  const accuracy = position.accuracyM != null ? `  ±${Math.round(position.accuracyM)} m` : '';
  return `${position.lat.toFixed(6)}, ${position.lon.toFixed(6)}${accuracy}`;
}

/** Re-renders once per second while `active`, for the elapsed time. */
function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), SCREEN_REFRESH_MS);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

export default function RecordScreen() {
  const c = useColors();
  const tracking = useTracking();
  const position = useThrottled(tracking.position, SCREEN_REFRESH_MS);
  const lastSeq = useThrottled(tracking.lastSeq, SCREEN_REFRESH_MS);
  const { status, startedAt } = tracking;
  const busy = tracking.transition != null;
  const now = useNow(status === 'recording');
  const dotColor = status === 'recording' ? c.danger : status === 'paused' ? c.warning : c.outline;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: dotColor }} />
        <ThemedText weight="regular" style={{ fontSize: 17 }}>
          {statusText(tracking)}
        </ThemedText>
      </View>

      <ThemedText weight="light" style={{ fontSize: 56, fontVariant: ['tabular-nums'] }}>
        {startedAt != null ? formatDuration(now - startedAt) : '00:00'}
      </ThemedText>
      <ThemedText muted style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
        {status === 'idle' ? ' ' : `${formatCount(lastSeq)} points stored`}
      </ThemedText>

      <View style={{ alignItems: 'center', gap: 4, marginVertical: 12 }}>
        <ThemedText style={{ fontSize: 17, fontVariant: ['tabular-nums'] }}>
          {positionText(position, status === 'recording')}
        </ThemedText>
        <ThemedText muted style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
          {position ? `Last fix ${formatTime(position.recordedAt)}` : ' '}
        </ThemedText>
        <ThemedText muted style={{ fontSize: 15 }}>
          {sourceText(tracking)}
        </ThemedText>
      </View>

      {status === 'idle' ? (
        <Button title="Start recording" disabled={busy} onPress={() => run(startRecording)} style={{ minWidth: 240 }} />
      ) : (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button
            title={status === 'recording' ? 'Pause' : 'Resume'}
            variant="secondary"
            disabled={busy}
            onPress={() => run(status === 'recording' ? pauseRecording : resumeRecording)}
            style={{ minWidth: 140 }}
          />
          <Button title="Stop" disabled={busy} onPress={confirmStop} style={{ minWidth: 140 }} />
        </View>
      )}
    </View>
  );
}
