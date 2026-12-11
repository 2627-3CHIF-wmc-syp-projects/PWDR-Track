import type { TextStyle } from 'react-native';

/**
 * League Spartan is loaded as one variable font file (wght axis 100–900).
 * Use only these fixed weights; prefer the lighter ones.
 */
export const FONT_FAMILY = 'League Spartan';

export const fontWeights = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
} as const;

export type FontWeight = keyof typeof fontWeights;

/** Small uppercase tracked label: buttons, section titles, stat tile captions, the dock. */
export const LABEL_TEXT: TextStyle = {
  fontSize: 12,
  letterSpacing: 1.2,
  textTransform: 'uppercase',
};
