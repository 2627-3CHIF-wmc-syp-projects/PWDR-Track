import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BannerTone } from '../../components/Banner';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ActivityMap } from '../../components/map/ActivityMap';
import { LIVE_MAP_ID } from '../../components/map/mapConfig';
import { SectionLabel } from '../../components/SectionLabel';
import { StatTile } from '../../components/StatTile';
import { ThemedText } from '../../components/ThemedText';
import { Toast } from '../../components/Toast';
import { useThrottled, useTracking } from '../../hooks/useTracking';
import { formatCount, formatDuration, formatTime } from '../../lib/format';
import { pauseRecording, resumeRecording, startRecording, stopRecording } from '../../lib/tracking';
import type { LivePosition, TrackingState } from '../../lib/trackingStore';
import { LABEL_TEXT, useColors } from '../../theme';

const SCREEN_REFRESH_MS = 1000;

/** Share of the screen height taken by the map. */
const MAP_SHARE = 0.45;
/** The panel below the map overlaps it by this much, with rounded corners. */
const PANEL_OVERLAP = 24;

/** The widest "Last fix" value, so the time keeps one font size whatever its digits. */
const LAST_FIX_TEMPLATE = '00:00:00';

/** Fixes less accurate than this are reported as weak GPS. */
const WEAK_ACCURACY_M = 20;

function run(action: () => Promise<void>) {
  action().catch((e: unknown) => Alert.alert('Recording', e instanceof Error ? e.message : String(e)));
}


function statusText({ status, transition }: TrackingState): string {
  switch (transition) {
    case 'restoring':
      return 'Loading';
    case 'starting':
      return 'Starting';
    case 'pausing':
      return 'Pausing';
    case 'resuming':
      return 'Resuming';
    case 'stopping':
      return 'Finishing';
  }
  switch (status) {
    case 'idle':
      return 'Ready';
    case 'recording':
      return 'Recording';
    case 'paused':
      return 'Paused';
  }
}

type StatusMessage = { id: string; tone: BannerTone; text: string };

/**
 * The toast for the current recording state, or null while idle. The id names the kind of
 * message, so a new toast appears when the kind changes, not on every new accuracy value.
 */
function statusMessage(status: TrackingState['status'], position: LivePosition | null): StatusMessage | null {
  if (status === 'idle') return null;
  if (status === 'paused') return { id: 'paused', tone: 'info', text: 'Paused. No points are recorded until you resume.' };
  if (!position) return { id: 'waiting', tone: 'warning', text: 'Waiting for GPS fix…' };
  if (position.accuracyM == null) return { id: 'fix', tone: 'good', text: 'GPS fix · accuracy unknown' };
  const accuracy = Math.round(position.accuracyM);
  return position.accuracyM > WEAK_ACCURACY_M
    ? { id: 'weak', tone: 'warning', text: `Weak GPS · accuracy ±${accuracy} m. Recording continues.` }
    : { id: 'fix', tone: 'good', text: `GPS fix · accuracy ±${accuracy} m` };
}

/** Re-renders once per second while `active`, for the elapsed time. */
function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    // The first tick is deferred, so the effect does not set state synchronously.
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, SCREEN_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [active]);
  return now;
}

function Coordinate({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <ThemedText muted style={{ fontSize: 15 }}>
        {label}
      </ThemedText>
      <ThemedText selectable weight="regular" style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
    </View>
  );
}

export default function RecordScreen() {
  const c = useColors();
  const tracking = useTracking();
  const position = useThrottled(tracking.position, SCREEN_REFRESH_MS);
  const lastSeq = useThrottled(tracking.lastSeq, SCREEN_REFRESH_MS);
  const { status, startedAt } = tracking;
  const busy = tracking.transition != null;
  const now = useNow(status === 'recording');
  const [confirmingFinish, setConfirmingFinish] = useState(false);
  const dotColor = status === 'recording' ? c.danger : status === 'paused' ? c.warning : c.outline;
  const message = statusMessage(status, position);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const mapHeight = Math.round(height * MAP_SHARE);

  return (
    <View style={{ flex: 1 }}>
      {/* The map runs under the status bar; the panel below overlaps its bottom edge. */}
      <ActivityMap
        activityId={tracking.activityId}
        fullscreen={false}
        onToggleFullscreen={() => router.push({ pathname: '/map/[id]', params: { id: LIVE_MAP_ID } })}
        insets={{ top: insets.top, right: 0, bottom: PANEL_OVERLAP, left: 0 }}
        style={{ height: mapHeight }}
      />

      <View
        style={{
          flex: 1,
          marginTop: -PANEL_OVERLAP,
          borderTopLeftRadius: PANEL_OVERLAP,
          borderTopRightRadius: PANEL_OVERLAP,
          backgroundColor: c.background,
        }}
      >
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, gap: 16 }}>
          <View style={{ gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
                <ThemedText weight="medium" style={LABEL_TEXT}>
                  {statusText(tracking)}
                </ThemedText>
              </View>
              <ThemedText muted style={{ fontSize: 13, fontVariant: ['tabular-nums'] }}>
                {startedAt != null ? `Started ${formatTime(startedAt).slice(0, 5)}` : ''}
              </ThemedText>
            </View>
            <ThemedText
              weight="light"
              style={{ fontSize: 60, lineHeight: 66, fontVariant: ['tabular-nums'] }}
              accessibilityLabel="Elapsed time"
            >
              {startedAt != null ? formatDuration(now - startedAt) : '00:00'}
            </ThemedText>
            <ThemedText muted style={{ fontSize: 13 }}>
              Elapsed time
            </ThemedText>
          </View>

          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <StatTile accent label="Points" icon="points" value={formatCount(lastSeq)} style={{ flex: 1 }} />
              <StatTile
                label="Accuracy"
                icon="locate"
                value={position?.accuracyM != null ? `±${Math.round(position.accuracyM)}` : '–'}
                unit={position?.accuracyM != null ? 'm' : undefined}
                style={{ flex: 1 }}
              />
            </View>
            {/* The last fix: its time and its altitude. */}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <StatTile
                label="Last fix"
                icon="time"
                value={position ? formatTime(position.recordedAt) : '–'}
                sizeTemplate={LAST_FIX_TEMPLATE}
                style={{ flex: 1 }}
              />
              <StatTile
                label="Altitude"
                icon="altitude"
                value={position?.altM != null ? formatCount(Math.round(position.altM)) : '–'}
                unit={position?.altM != null ? 'm' : undefined}
                style={{ flex: 1 }}
              />
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <SectionLabel>Position</SectionLabel>
            <Coordinate label="Latitude" value={position ? position.lat.toFixed(6) : '–'} />
            <Coordinate label="Longitude" value={position ? position.lon.toFixed(6) : '–'} />
          </View>
        </ScrollView>

        {/* Finish only from pause, so an accidental tap cannot end the recording. */}
        <View style={{ paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', gap: 10 }}>
          {status === 'idle' && (
            <Button
              title="Start recording"
              variant="accent"
              icon="record"
              disabled={busy}
              onPress={() => run(startRecording)}
              style={{ flex: 1 }}
            />
          )}
          {status === 'recording' && (
            <Button title="Pause" icon="pause" disabled={busy} onPress={() => run(pauseRecording)} style={{ flex: 1 }} />
          )}
          {status === 'paused' && (
            <>
              <Button
                title="Resume"
                variant="accent"
                icon="play"
                disabled={busy}
                onPress={() => run(resumeRecording)}
                style={{ flex: 1 }}
              />
              <Button
                title="Finish"
                icon="stop"
                disabled={busy}
                onPress={() => setConfirmingFinish(true)}
                style={{ flex: 1 }}
              />
            </>
          )}
        </View>
      </View>

      <Toast id={message?.id ?? null} tone={message?.tone ?? 'info'} text={message?.text ?? ''} />

      <ConfirmDialog
        visible={confirmingFinish}
        title="Finish recording?"
        message="The recording is saved and cannot be resumed."
        confirmTitle="Finish"
        onConfirm={() => {
          setConfirmingFinish(false);
          run(stopRecording);
        }}
        onCancel={() => setConfirmingFinish(false)}
      />
    </View>
  );
}
