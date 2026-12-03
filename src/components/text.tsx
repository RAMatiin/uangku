import { Text as RNText, StyleSheet, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/theme';

type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodyMedium'
  | 'bodySemibold'
  | 'caption'
  | 'captionMedium'
  | 'label'
  | 'amount'
  | 'hero'
  | 'heroSmall';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  weight?: keyof typeof fonts;
}

export function Text({
  variant = 'body',
  color,
  align,
  weight,
  style,
  children,
  ...rest
}: TextProps) {
  return (
    <RNText
      {...rest}
      style={[
        styles.base,
        variantStyles[variant],
        color ? { color } : null,
        align ? { textAlign: align } : null,
        weight ? { fontFamily: fonts[weight] } : null,
        style,
      ]}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: fonts.regular,
    color: colors.ink,
  },
});

const variantStyles = StyleSheet.create({
  display: {
    fontFamily: fonts.extrabold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  h1: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: fonts.bold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
  },
  h3: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  bodyMedium: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 21,
  },
  bodySemibold: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 21,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  captionMedium: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  hero: {
    fontFamily: fonts.extrabold,
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -1,
  },
  heroSmall: {
    fontFamily: fonts.extrabold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.7,
  },
});
