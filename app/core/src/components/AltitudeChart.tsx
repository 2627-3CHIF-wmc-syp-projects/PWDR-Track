import { useMemo, useState } from 'react';
import { View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import type { LocationPointRow } from '../db/schema';
import { formatCount, formatDuration } from '../lib/format';
import { radii, useColors } from '../theme';
import { SectionLabel } from './SectionLabel';
import { ThemedText } from './ThemedText';

const PLOT_HEIGHT = 96;
const LINE_WIDTH = 2;
const MARKER_SIZE = 8;
/** At most one sample per this many pixels, so the line stays smooth and cheap to draw. */
const PX_PER_SAMPLE = 4;
/** A flatter recording is drawn on this span, so GPS noise does not look like terrain. */
const MIN_SPAN_M = 10;

type Sample = { t: number; alt: number };

type Props = {
  points: readonly Pick<LocationPointRow, 'recorded_at' | 'alt_m'>[];
  style?: StyleProp<ViewStyle>;
};

/** Averages the points into at most `count` equal time buckets. Points without altitude are skipped. */
function sample(points: Props['points'], count: number): Sample[] {
  const valid = points.filter((p): p is { recorded_at: number; alt_m: number } => p.alt_m != null);
  if (valid.length < 2) return [];
  const start = valid[0].recorded_at;
  const span = Math.max(1, valid[valid.length - 1].recorded_at - start);
  const buckets = Array.from({ length: count }, () => ({ t: 0, alt: 0, n: 0 }));
  for (const p of valid) {
    const t = p.recorded_at - start;
    const bucket = buckets[Math.min(count - 1, Math.floor((t / span) * count))];
    bucket.t += t;
    bucket.alt += p.alt_m;
    bucket.n += 1;
  }
  return buckets.filter((b) => b.n > 0).map((b) => ({ t: b.t / b.n, alt: b.alt / b.n }));
}

function metres(value: number): string {
  return `${formatCount(Math.round(value))} m`;
}

/**
 * Altitude over elapsed time as a line. Drawn with plain views, one rotated bar per segment, so
 * it needs no native chart library. Touching the plot shows the value under the finger.
 */
export function AltitudeChart({ points, style }: Props) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  const samples = useMemo(
    () => (width > 0 ? sample(points, Math.max(2, Math.floor(width / PX_PER_SAMPLE))) : []),
    [points, width]
  );

  const geometry = useMemo(() => {
    if (samples.length < 2) return null;
    const alts = samples.map((s) => s.alt);
    const min = Math.min(...alts);
    const max = Math.max(...alts);
    const pad = Math.max(0, MIN_SPAN_M - (max - min)) / 2;
    const lo = min - pad;
    const hi = max + pad;
    const duration = samples[samples.length - 1].t;
    // The line is inset by half its width, so it is not clipped at the edges.
    const inset = LINE_WIDTH / 2;
    const x = (t: number) => inset + (duration > 0 ? (t / duration) * (width - 2 * inset) : 0);
    const y = (alt: number) => inset + (1 - (alt - lo) / (hi - lo)) * (PLOT_HEIGHT - 2 * inset);
    return { min, max, duration, xy: samples.map((s) => ({ x: x(s.t), y: y(s.alt) })), yMin: y(min), yMax: y(max) };
  }, [samples, width]);

  const track = (e: GestureResponderEvent) => {
    if (!geometry) return;
    const touchX = e.nativeEvent.locationX;
    let nearest = 0;
    geometry.xy.forEach((p, i) => {
      if (Math.abs(p.x - touchX) < Math.abs(geometry.xy[nearest].x - touchX)) nearest = i;
    });
    setActive(nearest);
  };

  const selected = geometry && active != null && active < samples.length ? active : null;
  const readout =
    selected != null
      ? `${metres(samples[selected].alt)} · ${formatDuration(samples[selected].t)}`
      : geometry
        ? `${metres(geometry.min)} – ${metres(geometry.max)}`
        : '';

  return (
    <View style={[{ backgroundColor: c.surface, borderRadius: radii.tile, padding: 12, gap: 8 }, style]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <SectionLabel>Altitude</SectionLabel>
        <ThemedText
          weight={selected != null ? 'regular' : 'light'}
          numberOfLines={1}
          style={{ fontSize: 13, fontVariant: ['tabular-nums'], flexShrink: 1 }}
        >
          {readout}
        </ThemedText>
      </View>

      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => geometry != null}
        onMoveShouldSetResponder={() => geometry != null}
        onResponderGrant={track}
        onResponderMove={track}
        onResponderRelease={() => setActive(null)}
        onResponderTerminate={() => setActive(null)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          geometry
            ? `Altitude chart, ${metres(geometry.min)} to ${metres(geometry.max)} over ${formatDuration(geometry.duration)}`
            : 'Altitude chart, no altitude data'
        }
        style={{ height: PLOT_HEIGHT }}
      >
        {geometry ? (
          <View pointerEvents="none" style={{ flex: 1 }}>
            {/* Gridlines at the highest and lowest altitude, labelled on the left. */}
            {[
              { key: 'max', top: geometry.yMax, label: metres(geometry.max), above: false },
              { key: 'min', top: geometry.yMin, label: metres(geometry.min), above: true },
            ].map((line) => (
              <View key={line.key} style={{ position: 'absolute', left: 0, right: 0, top: line.top }}>
                <View style={{ height: 1, backgroundColor: c.hairline }} />
                <ThemedText
                  muted
                  style={{
                    position: 'absolute',
                    left: 0,
                    ...(line.above ? { bottom: 2 } : { top: 2 }),
                    fontSize: 11,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {line.label}
                </ThemedText>
              </View>
            ))}

            {geometry.xy.slice(1).map((b, i) => {
              const a = geometry.xy[i];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              // Lengthened by the line width, so neighbouring segments overlap at the joints.
              const length = Math.hypot(dx, dy) + LINE_WIDTH;
              return (
                <View
                  key={i}
                  style={{
                    position: 'absolute',
                    left: (a.x + b.x) / 2 - length / 2,
                    top: (a.y + b.y) / 2 - LINE_WIDTH / 2,
                    width: length,
                    height: LINE_WIDTH,
                    borderRadius: LINE_WIDTH / 2,
                    backgroundColor: c.text,
                    transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
                  }}
                />
              );
            })}

            {selected != null && (
              <>
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: geometry.xy[selected].x - 0.5,
                    width: 1,
                    backgroundColor: c.outline,
                  }}
                />
                <View
                  style={{
                    position: 'absolute',
                    left: geometry.xy[selected].x - MARKER_SIZE / 2 - 2,
                    top: geometry.xy[selected].y - MARKER_SIZE / 2 - 2,
                    width: MARKER_SIZE + 4,
                    height: MARKER_SIZE + 4,
                    borderRadius: (MARKER_SIZE + 4) / 2,
                    borderWidth: 2,
                    borderColor: c.surface,
                    backgroundColor: c.text,
                  }}
                />
              </>
            )}
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ThemedText muted style={{ fontSize: 13 }}>
              No altitude data.
            </ThemedText>
          </View>
        )}
      </View>

      {geometry && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <ThemedText muted style={{ fontSize: 11, fontVariant: ['tabular-nums'] }}>
            00:00
          </ThemedText>
          <ThemedText muted style={{ fontSize: 11, fontVariant: ['tabular-nums'] }}>
            {formatDuration(geometry.duration)}
          </ThemedText>
        </View>
      )}
    </View>
  );
}
