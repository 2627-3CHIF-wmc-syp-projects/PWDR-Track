import { SymbolView } from 'expo-symbols';
import lightAndroid from 'expo-symbols/androidWeights/light';
import type { ColorValue } from 'react-native';

/**
 * The icon set used by the app. SF Symbols on iOS, Material Symbols on Android and web, both in
 * the light weight to stay close to the thin line icons of the design.
 */
const ICONS = {
  record: { ios: 'record.circle', android: 'radio_button_checked', web: 'radio_button_checked' },
  list: { ios: 'list.bullet', android: 'format_list_bulleted', web: 'format_list_bulleted' },
  settings: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  pause: { ios: 'pause', android: 'pause', web: 'pause' },
  play: { ios: 'play', android: 'play_arrow', web: 'play_arrow' },
  stop: { ios: 'stop', android: 'stop', web: 'stop' },
  check: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  locate: { ios: 'location', android: 'my_location', web: 'my_location' },
  points: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  time: { ios: 'clock', android: 'schedule', web: 'schedule' },
  altitude: { ios: 'mountain.2', android: 'landscape', web: 'landscape' },
  download: { ios: 'square.and.arrow.down', android: 'download', web: 'download' },
  expand: { ios: 'arrow.up.left.and.arrow.down.right', android: 'open_in_full', web: 'open_in_full' },
  collapse: { ios: 'arrow.down.right.and.arrow.up.left', android: 'close_fullscreen', web: 'close_fullscreen' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
} as const;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  color: ColorValue;
  size?: number;
};

export function Icon({ name, color, size = 20 }: Props) {
  return (
    <SymbolView
      name={ICONS[name]}
      tintColor={color}
      size={size}
      weight={{ ios: 'light', android: lightAndroid }}
      style={{ width: size, height: size }}
    />
  );
}
