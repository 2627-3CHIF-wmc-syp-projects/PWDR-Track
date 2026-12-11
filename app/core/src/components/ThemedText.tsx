import { Text, type TextProps } from 'react-native';
import { FONT_FAMILY, fontWeights, useColors, type FontWeight } from '../theme';

type Props = TextProps & {
  weight?: FontWeight;
  muted?: boolean;
};

export function ThemedText({ weight = 'light', muted = false, style, ...rest }: Props) {
  const c = useColors();
  return (
    <Text
      style={[
        { fontFamily: FONT_FAMILY, fontWeight: fontWeights[weight], color: muted ? c.text2 : c.text },
        style,
      ]}
      {...rest}
    />
  );
}
