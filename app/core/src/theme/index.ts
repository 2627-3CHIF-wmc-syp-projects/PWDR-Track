import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ColorRoles } from './colors';
import { useThemePreference } from './preference';

export { darkColors, lightColors, type ColorRoles } from './colors';
export { setThemePreference, THEME_PREFERENCES, useThemePreference, type ThemePreference } from './preference';
export { FONT_FAMILY, fontWeights, LABEL_TEXT, type FontWeight } from './typography';

export type Scheme = 'light' | 'dark';

/** Corner radii used across the app. Buttons, chips and the dock are fully rounded pills. */
export const radii = {
  tile: 16,
  field: 12,
  pill: 999,
} as const;

/**
 * The scheme in use: the Settings choice, or the system scheme for "System". The explicit choice
 * is read first because `Appearance.setColorScheme` has no effect on web.
 */
export function useScheme(): Scheme {
  const preference = useThemePreference();
  const system = useColorScheme();
  if (preference !== 'system') return preference;
  return system === 'dark' ? 'dark' : 'light';
}

export function useColors(): ColorRoles {
  return useScheme() === 'dark' ? darkColors : lightColors;
}
