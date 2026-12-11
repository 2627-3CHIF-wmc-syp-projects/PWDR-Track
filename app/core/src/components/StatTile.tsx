import { View, type StyleProp, type ViewStyle } from 'react-native';
import { LABEL_TEXT, radii, useColors } from '../theme';
import { Icon, type IconName } from './Icon';
import { ThemedText } from './ThemedText';

type Props = {
  label: string;
  value: string;
  unit?: string;
  icon?: IconName;
  /** The lime tile for the hero stat of a screen. Use it once per screen at most. */
  accent?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One number, one unit, one label. */
export function StatTile({ label, value, unit, icon, accent = false, style }: Props) {
  const c = useColors();
  const text = accent ? c.onAccent : c.text;
  const muted = accent ? c.onAccent : c.text2;
  return (
    <View
      style={[
        { backgroundColor: accent ? c.accent : c.surface, borderRadius: radii.tile, padding: 16, gap: 10 },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {icon && <Icon name={icon} color={muted} size={14} />}
        <ThemedText weight="regular" numberOfLines={1} style={[LABEL_TEXT, { fontSize: 11, color: muted }]}>
          {label}
        </ThemedText>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
        <ThemedText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 30, color: text, fontVariant: ['tabular-nums'], flexShrink: 1 }}
        >
          {value}
        </ThemedText>
        {unit && <ThemedText style={{ fontSize: 14, color: text }}>{unit}</ThemedText>}
      </View>
    </View>
  );
}
