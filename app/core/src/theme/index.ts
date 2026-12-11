import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ColorRoles } from './colors';

export { darkColors, lightColors, type ColorRoles } from './colors';
export { FONT_FAMILY, fontWeights, type FontWeight } from './typography';

export function useColors(): ColorRoles {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}
