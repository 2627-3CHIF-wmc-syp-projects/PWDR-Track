import { Pressable } from 'react-native';
import { useColors } from '../theme';
import { ThemedText } from './ThemedText';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PrimaryButton({ title, onPress, disabled = false }: Props) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: c.primary,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        minWidth: 240,
        alignItems: 'center',
      })}
    >
      <ThemedText weight="medium" style={{ color: c.onPrimary, fontSize: 17 }}>
        {title}
      </ThemedText>
    </Pressable>
  );
}
