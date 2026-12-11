import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Appearance, Platform } from 'react-native';

/**
 * The theme chosen in Settings. Stored in the key-value store of expo-sqlite, which reads
 * synchronously, so the first frame already uses the saved theme.
 */
export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

const STORAGE_KEY = 'theme_preference';

function isPreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.includes(value as ThemePreference);
}

function readStored(): ThemePreference {
  try {
    const value = Storage.getItemSync(STORAGE_KEY);
    return isPreference(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

/**
 * Overrides the native appearance as well, so alerts, the keyboard and the status bar match.
 * Skipped on web, where react-native-web's `Appearance` has no `setColorScheme`. This module
 * also runs during the web server export that release builds perform.
 */
function applyToNative(preference: ThemePreference): void {
  if (Platform.OS === 'web') return;
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
}

let preference = readStored();
applyToNative(preference);

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getPreference(): ThemePreference {
  return preference;
}

export function setThemePreference(next: ThemePreference): void {
  if (next === preference) return;
  preference = next;
  applyToNative(next);
  try {
    Storage.setItemSync(STORAGE_KEY, next);
  } catch {
    // The choice still applies for this session.
  }
  listeners.forEach((listener) => listener());
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, getPreference, getPreference);
}
