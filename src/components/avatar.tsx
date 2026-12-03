import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/text';
import { getInitials } from '@/lib/format';
import { colors, fonts, radius } from '@/theme';

const PALETTE = [
  { bg: '#E2F7ED', fg: '#067A53' },
  { bg: '#EAF1FE', fg: '#1D4ED8' },
  { bg: '#F2ECFE', fg: '#6D28D9' },
  { bg: '#FEF3DC', fg: '#B45309' },
  { bg: '#FCE8E9', fg: '#B42318' },
  { bg: '#E6F7F8', fg: '#0E7490' },
];

function colorFor(seed: string) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 997;
  }
  return PALETTE[hash % PALETTE.length];
}

interface AvatarProps {
  name?: string | null;
  email?: string | null;
  size?: number;
}

export function Avatar({ name, email, size = 44 }: AvatarProps) {
  const palette = colorFor(name || email || 'U');
  const initials = getInitials(name, email);

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.bg,
        },
      ]}>
      <Text
        style={[
          styles.initials,
          { color: palette.fg, fontSize: Math.max(12, Math.round(size * 0.34)) },
        ]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.white,
  },
  initials: {
    fontFamily: fonts.bold,
    letterSpacing: 0.2,
  },
});

export const avatarRadius = radius.pill;
