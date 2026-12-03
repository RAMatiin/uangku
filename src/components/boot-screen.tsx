import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { Text } from '@/components/text';
import { colors, withAlpha } from '@/theme';

interface BootScreenProps {
  message?: string;
}

export function BootScreen({ message = 'Menyiapkan Uangku...' }: BootScreenProps) {
  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.hero1, colors.hero2]} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <View style={styles.content}>
        <BrandMark size={72} light />
        <Text variant="h2" color={colors.white} style={styles.brand}>
          Uangku
        </Text>
        <Text variant="body" color={withAlpha(colors.white, 0.65)} align="center">
          {message}
        </Text>
        <ActivityIndicator color={colors.lime} style={styles.spinner} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.hero1,
  },
  glowTop: {
    position: 'absolute',
    top: -120,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 280,
    backgroundColor: withAlpha(colors.lime, 0.08),
  },
  glowBottom: {
    position: 'absolute',
    bottom: -140,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 320,
    backgroundColor: withAlpha(colors.primary, 0.12),
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 10,
  },
  brand: {
    marginTop: 6,
  },
  spinner: {
    marginTop: 18,
  },
});
