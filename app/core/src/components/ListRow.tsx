import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useColors } from '../theme';
import { Icon } from './Icon';
import { ThemedText } from './ThemedText';

type Props = {
  title: string;
  subtitle?: string;
  /** A status dot or an icon in front of the title. */
  leading?: ReactNode;
  /** Shown before the chevron, for example a status tag. */
  trailing?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityHint?: string;
  /** Hide the bottom divider on the last row of a group. */
  last?: boolean;
};

/** A row in a list with a bottom hairline divider. Pressable rows show a chevron. */
export function ListRow({ title, subtitle, leading, trailing, onPress, onLongPress, accessibilityHint, last }: Props) {
  const c = useColors();
  const pressable = onPress != null;
  return (
    <Pressable
      accessibilityRole={pressable ? 'button' : undefined}
      accessibilityHint={accessibilityHint}
      disabled={!pressable && onLongPress == null}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        minHeight: 64,
        paddingVertical: 12,
        borderBottomWidth: last ? 0 : 1,
        borderColor: c.hairline,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {leading}
      <View style={{ flex: 1, gap: 3 }}>
        <ThemedText weight="regular" numberOfLines={1} style={{ fontSize: 16 }}>
          {title}
        </ThemedText>
        {subtitle != null && (
          <ThemedText muted numberOfLines={1} style={{ fontSize: 13, fontVariant: ['tabular-nums'] }}>
            {subtitle}
          </ThemedText>
        )}
      </View>
      {trailing}
      {pressable && <Icon name="chevronRight" color={c.text2} size={16} />}
    </Pressable>
  );
}
