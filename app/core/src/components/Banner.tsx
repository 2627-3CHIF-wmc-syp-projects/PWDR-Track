import { View } from 'react-native';
import { radii, useColors } from '../theme';
import { Icon } from './Icon';
import { ThemedText } from './ThemedText';

export type BannerTone = 'good' | 'warning' | 'danger' | 'info';

const ICONS = { good: 'check', warning: 'warning', danger: 'warning', info: 'info' } as const;

/** Inline feedback: surface fill, 1 px border and icon in the status color, text in the text color. */
export function Banner({ tone, text }: { tone: BannerTone; text: string }) {
  const c = useColors();
  const color = tone === 'info' ? c.outline : c[tone];
  return (
    <View
      accessibilityRole="summary"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: radii.field,
        borderWidth: 1,
        borderColor: color,
        backgroundColor: c.surface,
      }}
    >
      <Icon name={ICONS[tone]} color={color} size={18} />
      <ThemedText weight="regular" style={{ fontSize: 14, flex: 1 }}>
        {text}
      </ThemedText>
    </View>
  );
}
