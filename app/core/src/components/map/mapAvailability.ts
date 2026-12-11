import { TurboModuleRegistry } from 'react-native';
import type { TrackMap as TrackMapComponent } from './TrackMap';

/**
 * MapLibre is native code. It is missing in Expo Go and in builds made before it was added, and
 * importing it there throws at load time, which takes the whole screen down. The map module is
 * therefore loaded only when its native part is registered.
 */
export const MAP_AVAILABLE = TurboModuleRegistry.get('MLRNCameraModule') != null;

export const TrackMap: typeof TrackMapComponent | null = MAP_AVAILABLE
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('./TrackMap') as typeof import('./TrackMap')).TrackMap
  : null;
