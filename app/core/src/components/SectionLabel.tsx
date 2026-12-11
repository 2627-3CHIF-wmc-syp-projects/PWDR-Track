import type { StyleProp, TextStyle } from 'react-native';
import { LABEL_TEXT } from '../theme';
import { ThemedText } from './ThemedText';

/** Uppercase caption above a group of rows, tiles or fields. */
export function SectionLabel({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return (
    <ThemedText weight="regular" muted style={[LABEL_TEXT, { fontSize: 11 }, style]}>
      {children}
    </ThemedText>
  );
}
