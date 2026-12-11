import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useColors } from '../theme';
import { ThemedText } from './ThemedText';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  /**
   * `primary` for the main action of a screen, `secondary` for the others, `danger` for
   * destructive actions such as delete.
   */
  variant?: 'primary' | 'secondary' | 'danger';
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, disabled = false, variant = 'primary', style }: Props) {
  const c = useColors();
  const primary = variant === 'primary';
  const textColor = primary ? c.onPrimary : variant === 'danger' ? c.danger : c.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: primary ? c.primary : c.surface2,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
          paddingVertical: 14,
          paddingHorizontal: 24,
          borderRadius: 12,
          alignItems: 'center',
        },
        style,
      ]}
    >
      <ThemedText weight="medium" style={{ color: textColor, fontSize: 17 }}>
        {title}
      </ThemedText>
    </Pressable>
  );
}
