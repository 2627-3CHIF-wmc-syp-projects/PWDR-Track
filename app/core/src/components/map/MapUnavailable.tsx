import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useColors } from '../../theme';
import { IconButton } from '../IconButton';
import { ThemedText } from '../ThemedText';
import type { MapInsets } from './TrackMap';

type Props = {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  insets?: MapInsets;
  style?: StyleProp<ViewStyle>;
};

const NO_INSETS: MapInsets = { top: 0, right: 0, bottom: 0, left: 0 };

/** Shown in place of the map when the app binary has no MapLibre (for example in Expo Go). */
export function MapUnavailable({ fullscreen, onToggleFullscreen, insets = NO_INSETS, style }: Props) {
  const c = useColors();
  return (
    <View style={[{ backgroundColor: c.surface2 }, style]}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingHorizontal: 32,
        }}
      >
        <ThemedText weight="regular" style={{ fontSize: 15, textAlign: 'center' }}>
          Map not available in this build
        </ThemedText>
        <ThemedText muted style={{ fontSize: 13, textAlign: 'center' }}>
          The map needs a development or release build of the app. Expo Go cannot show it.
        </ThemedText>
      </View>
      {/* Keeps the way back from the full screen route. */}
      {fullscreen && (
        <IconButton
          icon="collapse"
          accessibilityLabel="Exit full screen"
          onPress={onToggleFullscreen}
          style={{ position: 'absolute', right: insets.right + 12, bottom: insets.bottom + 12 }}
        />
      )}
    </View>
  );
}
