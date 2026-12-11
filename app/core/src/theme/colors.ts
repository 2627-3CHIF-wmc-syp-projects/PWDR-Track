/**
 * Color roles from docs/design/COLOR-PALETTE.md.
 * Do not add colors here that are not in the palette document.
 */
export type ColorRoles = {
  background: string;
  surface: string;
  surface2: string;
  hairline: string;
  outline: string;
  text: string;
  text2: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  good: string;
  warning: string;
  danger: string;
  accentGreen: string;
  accentBlue: string;
  accentRed: string;
  accentBlack: string;
};

export const lightColors: ColorRoles = {
  background: '#FFFFFF',
  surface: '#F2F2EE',
  surface2: '#E1E1DA',
  hairline: '#CFCFC6',
  outline: '#6E6E66',
  text: '#0F0F0F',
  text2: '#3D3D3A',
  primary: '#0F0F0F',
  onPrimary: '#FFFFFF',
  accent: '#D4F000',
  onAccent: '#0F0F0F',
  good: '#0B7430',
  warning: '#C08300',
  danger: '#C21807',
  accentGreen: '#00793A',
  accentBlue: '#0070C0',
  accentRed: '#D00F1B',
  accentBlack: '#0F0F0F',
};

export const darkColors: ColorRoles = {
  background: '#0B0B0A',
  surface: '#171716',
  surface2: '#242421',
  hairline: '#363632',
  outline: '#8E8E85',
  text: '#F5F5F0',
  text2: '#B8B8AF',
  primary: '#F5F5F0',
  onPrimary: '#0F0F0F',
  accent: '#D4F000',
  onAccent: '#0F0F0F',
  good: '#3FD16F',
  warning: '#FFA640',
  danger: '#FF6B5B',
  accentGreen: '#3FD16F',
  accentBlue: '#4DA3FF',
  accentRed: '#FF5A5F',
  accentBlack: '#F5F5F0',
};
