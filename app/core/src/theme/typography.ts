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
