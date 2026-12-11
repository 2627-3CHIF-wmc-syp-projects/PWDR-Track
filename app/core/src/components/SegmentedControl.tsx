import { Pressable, View } from 'react-native';
import { LABEL_TEXT, radii, useColors } from '../theme';
import { ThemedText } from './ThemedText';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

/** A pill track on Surface; the selected segment is filled with Primary. */
export function SegmentedControl<T extends string>({ options, value, onChange, accessibilityLabel }: Props<T>) {
  const c = useColors();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', padding: 4, borderRadius: radii.pill, backgroundColor: c.surface }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              height: 36,
              borderRadius: radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: selected ? c.primary : 'transparent',
            }}
          >
            <ThemedText
              weight={selected ? 'medium' : 'regular'}
              style={[LABEL_TEXT, { fontSize: 11, color: selected ? c.onPrimary : c.text2 }]}
            >
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
