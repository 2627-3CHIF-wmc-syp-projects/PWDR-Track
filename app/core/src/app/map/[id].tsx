import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityMap } from '../../components/map/ActivityMap';
import { LIVE_MAP_ID } from '../../components/map/mapConfig';
import { useTracking } from '../../hooks/useTracking';

/**
 * Full screen map of a recording. `id` is a recording id, or `live` for the record screen: the
 * active recording, or the phone's position when nothing is recorded. The collapse button and the
 * system back gesture both return to the previous screen.
 */
export default function MapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tracking = useTracking();
  const insets = useSafeAreaInsets();
  const activityId = id === LIVE_MAP_ID ? tracking.activityId : id;

  return (
    <View style={{ flex: 1 }}>
      <ActivityMap
        activityId={activityId}
        fullscreen
        onToggleFullscreen={() => router.back()}
        insets={{ top: insets.top, right: insets.right, bottom: insets.bottom, left: insets.left }}
        style={{ flex: 1 }}
      />
    </View>
  );
}
