import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { radii, useColors, type ColorRoles } from '../theme';
import { Icon, type IconName } from './Icon';

/**
 * - `primary`: filled, flips between black and white with the theme. Used over the map.
 * - `secondary`: outlined.
 * - `danger`: outlined in the danger color, for destructive actions.
 */
type Variant = 'primary' | 'secondary' | 'danger';

type Props = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: Variant;
  /** Diameter; 44 is the minimum touch target. */
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

function variantColors(c: ColorRoles, variant: Variant): { background: string; border: string; icon: string } {
  switch (variant) {
    case 'primary':
      return { background: c.primary, border: c.primary, icon: c.onPrimary };
    case 'secondary':
      return { background: c.background, border: c.outline, icon: c.text };
    case 'danger':
      return { background: c.background, border: c.danger, icon: c.danger };
  }
}

/** Round icon-only button. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'primary',
  size = 44,
  disabled = false,
  style,
}: Props) {
  const c = useColors();
  const colors = variantColors(c, variant);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: radii.pill,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} color={colors.icon} size={20} />
    </Pressable>
  );
}
