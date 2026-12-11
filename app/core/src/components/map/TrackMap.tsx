import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  RasterSource,
  type CameraRef,
  type InitialViewState,
} from '@maplibre/maplibre-react-native';
import type { FeatureCollection } from 'geojson';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { segmentBounds, trackGeoJSON, type LngLat } from '../../lib/track';
import { useColors, useScheme } from '../../theme';
import { IconButton } from '../IconButton';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  FOLLOW_ZOOM,
  MAP_STYLE_URLS,
  MAX_ZOOM,
  PISTE_ATTRIBUTION,
  PISTE_MAX_ZOOM,
  PISTE_TILE_URL,
  TRACK_COLORS,
} from './mapConfig';

/** Space taken by other UI over the map edges, in points. */
export type MapInsets = { top: number; right: number; bottom: number; left: number };

type Props = {
  /** The track, already split into segments (see `trackSegments`). */
  segments: LngLat[][];
  /** The live position, drawn as a dot. */
  current: LngLat | null;
  /**
   * `follow`: the camera centers on `current` while it moves (live recording, no recording).
   * `fit`: the camera shows the whole track (past recording).
   */
  mode: 'follow' | 'fit';
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  insets?: MapInsets;
  style?: StyleProp<ViewStyle>;
};

const NO_INSETS: MapInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const EDGE = 12;
const FIT_PADDING = 40;
const FOLLOW_DURATION_MS = 600;
const RECENTER_DURATION_MS = 400;

/** Camera calls fail while the native map is not ready; the next update tries again. */
function safely(call: () => unknown): void {
  try {
    const result = call();
    if (result instanceof Promise) result.catch(() => undefined);
  } catch {
    // Not ready yet.
  }
}

function fitPadding(insets: MapInsets) {
  return {
    top: insets.top + FIT_PADDING,
    right: insets.right + FIT_PADDING,
    bottom: insets.bottom + FIT_PADDING,
    left: insets.left + FIT_PADDING,
  };
}

/**
 * Map with the ski piste overlay and a recording's track. Panning detaches the camera from the
 * position or track; the locate button brings it back.
 */
export function TrackMap({ segments, current, mode, fullscreen, onToggleFullscreen, insets = NO_INSETS, style }: Props) {
  const scheme = useScheme();
  const c = useColors();
  const cameraRef = useRef<CameraRef>(null);
  const [ready, setReady] = useState(false);
  const [detached, setDetached] = useState(false);

  const bounds = useMemo(() => segmentBounds(segments), [segments]);
  const track = useMemo(() => trackGeoJSON(segments, mode === 'fit'), [segments, mode]);
  const currentLng = current?.[0];
  const currentLat = current?.[1];
  const currentData = useMemo<FeatureCollection>(
    () => ({
      type: 'FeatureCollection',
      features:
        currentLng != null && currentLat != null
          ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [currentLng, currentLat] } }]
          : [],
    }),
    [currentLng, currentLat]
  );

  // The first frame already shows the right place if the data is known at mount.
  const [initial] = useState<{ view: InitialViewState; placed: boolean }>(() => {
    if (mode === 'follow' && current) return { view: { center: current, zoom: FOLLOW_ZOOM }, placed: true };
    if (bounds) return { view: { bounds, padding: fitPadding(insets) }, placed: true };
    if (current) return { view: { center: current, zoom: FOLLOW_ZOOM }, placed: true };
    return { view: { center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM }, placed: false };
  });
  // Whether the camera already shows the data. Data that arrives later is moved to once.
  const placed = useRef(initial.placed);

  /** Moves the camera to the position (follow) or the whole track (fit). */
  const recenter = useCallback(
    (duration: number) => {
      const camera = cameraRef.current;
      if (!camera) return false;
      if (mode === 'follow' && currentLng != null && currentLat != null) {
        safely(() => camera.easeTo({ center: [currentLng, currentLat], zoom: FOLLOW_ZOOM, duration }));
        return true;
      }
      if (bounds) {
        safely(() => camera.fitBounds(bounds, { padding: fitPadding(insets), duration, easing: 'ease' }));
        return true;
      }
      if (currentLng != null && currentLat != null) {
        safely(() => camera.easeTo({ center: [currentLng, currentLat], zoom: FOLLOW_ZOOM, duration }));
        return true;
      }
      return false;
    },
    [mode, currentLng, currentLat, bounds, insets]
  );

  // Data that arrives after the map is ready: jump there once.
  useEffect(() => {
    if (!ready || placed.current) return;
    if (recenter(0)) placed.current = true;
  }, [ready, recenter]);

  // Follow mode: keep the position in view while it moves, at the zoom the person chose.
  useEffect(() => {
    if (!ready || !placed.current || mode !== 'follow' || detached) return;
    if (currentLng == null || currentLat == null) return;
    const camera = cameraRef.current;
    if (camera) safely(() => camera.easeTo({ center: [currentLng, currentLat], duration: FOLLOW_DURATION_MS }));
  }, [ready, mode, detached, currentLng, currentLat]);

  const canRecenter = (mode === 'follow' && current != null) || bounds != null;

  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={MAP_STYLE_URLS[scheme]}
        contentInset={insets}
        attribution
        tintColor={c.text2}
        attributionPosition={{ bottom: insets.bottom + 6, left: insets.left + 6 }}
        logo={false}
        compass={false}
        scaleBar={false}
        touchRotate={false}
        touchPitch={false}
        onDidFinishLoadingMap={() => setReady(true)}
        onRegionWillChange={(e) => {
          if (e.nativeEvent.userInteraction) setDetached(true);
        }}
      >
        <Camera ref={cameraRef} initialViewState={initial.view} maxZoom={MAX_ZOOM} />

        <RasterSource
          id="pistes"
          tiles={[PISTE_TILE_URL]}
          tileSize={256}
          maxzoom={PISTE_MAX_ZOOM}
          attribution={PISTE_ATTRIBUTION}
        >
          <Layer type="raster" id="pistes-overlay" paint={{ 'raster-opacity': 0.95 }} />
        </RasterSource>

        <GeoJSONSource id="track" data={track}>
          <Layer
            type="line"
            id="track-casing"
            filter={['==', ['get', 'kind'], 'line']}
            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': TRACK_COLORS.casing,
              'line-width': ['interpolate', ['linear'], ['zoom'], 10, 5, 16, 9],
            }}
          />
          <Layer
            type="line"
            id="track-line"
            filter={['==', ['get', 'kind'], 'line']}
            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': TRACK_COLORS.line,
              'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2.5, 16, 5],
            }}
          />
          <Layer
            type="circle"
            id="track-ends"
            filter={['match', ['get', 'kind'], ['start', 'end'], true, false]}
            paint={{
              'circle-radius': 6,
              'circle-color': ['match', ['get', 'kind'], 'end', TRACK_COLORS.line, TRACK_COLORS.start],
              'circle-stroke-width': 2.5,
              'circle-stroke-color': TRACK_COLORS.casing,
            }}
          />
        </GeoJSONSource>

        <GeoJSONSource id="current" data={currentData}>
          <Layer
            type="circle"
            id="current-position"
            paint={{
              'circle-radius': 8,
              'circle-color': TRACK_COLORS.line,
              'circle-stroke-width': 3,
              'circle-stroke-color': TRACK_COLORS.casing,
            }}
          />
        </GeoJSONSource>
      </Map>

      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', right: insets.right + EDGE, bottom: insets.bottom + EDGE, gap: 10 }}
      >
        {detached && canRecenter && (
          <IconButton
            icon="locate"
            accessibilityLabel={mode === 'follow' ? 'Center on position' : 'Show whole track'}
            onPress={() => {
              setDetached(false);
              recenter(RECENTER_DURATION_MS);
            }}
          />
        )}
        <IconButton
          icon={fullscreen ? 'collapse' : 'expand'}
          accessibilityLabel={fullscreen ? 'Exit full screen' : 'Full screen'}
          onPress={onToggleFullscreen}
        />
      </View>
    </View>
  );
}
