import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { LABEL_TEXT, radii, useColors, type ColorRoles } from '../theme';
import { Icon, type IconName } from './Icon';
import { ThemedText } from './ThemedText';

/**
 * - `primary`: the main action of a screen (black in light mode, white in dark mode).
 * - `accent`: the hi-vis call to action, such as starting a recording.
 * - `secondary`: other actions, outlined.
 * - `danger`: destructive actions such as delete.
 * - `ghost`: a text-only action with no container.
 */
export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'danger' | 'ghost';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
};

function variantColors(c: ColorRoles, variant: ButtonVariant): { background: string; border: string; text: string } {
  switch (variant) {
    case 'primary':
      return { background: c.primary, border: c.primary, text: c.onPrimary };
    case 'accent':
      return { background: c.accent, border: c.accent, text: c.onAccent };
    case 'secondary':
      return { background: 'transparent', border: c.outline, text: c.text };
    case 'danger':
      return { background: c.danger, border: c.danger, text: c.onPrimary };
    case 'ghost':
      return { background: 'transparent', border: 'transparent', text: c.text };
  }
}

/** Pill button with an uppercase tracked label. */
export function Button({ title, onPress, disabled = false, variant = 'primary', icon, style }: Props) {
  const c = useColors();
  const colors = variantColors(c, variant);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 52,
          paddingHorizontal: 24,
          borderRadius: radii.pill,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.background,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {icon && <Icon name={icon} color={colors.text} size={18} />}
        <ThemedText weight="medium" numberOfLines={1} style={[LABEL_TEXT, { color: colors.text }]}>
          {title}
        </ThemedText>
      </View>
    </Pressable>
  );
}
