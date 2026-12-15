import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { LABEL_TEXT, radii, useColors } from '../theme';
import { Icon, type IconName } from './Icon';
import { ThemedText } from './ThemedText';

const VALUE_SIZE = 30;

type Props = {
  label: string;
  value: string;
  unit?: string;
  icon?: IconName;
  /** The lime tile for the hero stat of a screen. Use it once per screen at most. */
  accent?: boolean;
  /**
   * The widest text the value can show, such as "00:00:00" for a clock time. The value then keeps
   * one font size, the largest at which this template fits, instead of shrinking to fit each
   * value. Without it, long values shrink and short ones do not.
   */
  sizeTemplate?: string;
  style?: StyleProp<ViewStyle>;
};

/** One number, one unit, one label. */
export function StatTile({ label, value, unit, icon, accent = false, sizeTemplate, style }: Props) {
  const c = useColors();
  const text = accent ? c.onAccent : c.text;
  const muted = accent ? c.onAccent : c.text2;
  // Widths of the value row and of the template at VALUE_SIZE, both measured on layout.
  const [rowWidth, setRowWidth] = useState(0);
  const [unitWidth, setUnitWidth] = useState(0);
  const [templateWidth, setTemplateWidth] = useState(0);

  const fixedSize =
    sizeTemplate && rowWidth > 0 && templateWidth > 0
      ? Math.min(VALUE_SIZE, Math.floor((VALUE_SIZE * (rowWidth - (unit ? unitWidth : 0))) / templateWidth))
      : null;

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
      <View
        onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}
      >
        {sizeTemplate && (
          // Measured off-screen at the full size; never visible or read by screen readers.
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ position: 'absolute', left: 0, top: 0, width: 10_000, opacity: 0 }}
          >
            <ThemedText
              numberOfLines={1}
              onTextLayout={(e) => setTemplateWidth(e.nativeEvent.lines[0]?.width ?? 0)}
              style={{ alignSelf: 'flex-start', fontSize: VALUE_SIZE, fontVariant: ['tabular-nums'] }}
            >
              {sizeTemplate}
            </ThemedText>
          </View>
        )}
        <ThemedText
          numberOfLines={1}
          // Until the template is measured (or where onTextLayout is unsupported, as on web), the
          // value shrinks to fit like any other tile.
          adjustsFontSizeToFit={fixedSize == null}
          style={{ fontSize: fixedSize ?? VALUE_SIZE, color: text, fontVariant: ['tabular-nums'], flexShrink: 1 }}
        >
          {value}
        </ThemedText>
        {unit && (
          <ThemedText
            onLayout={(e) => setUnitWidth(e.nativeEvent.layout.width + 4)}
            style={{ fontSize: 14, color: text }}
          >
            {unit}
          </ThemedText>
        )}
      </View>
    </View>
  );
}
