import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius, withAlpha } from '@/theme';

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'people-outline',
    title: 'Dompet bersama',
    body: 'Undang pasangan atau keluarga dengan satu kode.',
  },
  {
    icon: 'pie-chart-outline',
    title: 'Anggaran & target',
    body: 'Pantau pengeluaran dan tabungan tanpa spreadsheet.',
  },
  {
    icon: 'bar-chart-outline',
    title: 'Laporan rapi',
    body: 'Lihat ke mana uang pergi setiap bulan.',
  },
];

export default function WelcomeScreen() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[colors.hero1, colors.hero2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <View style={styles.brandRow}>
            <BrandMark size={46} light />
            <Text variant="h3" color={colors.white}>
              Uangku
            </Text>
          </View>

          <View style={styles.hero}>
            <View style={styles.badge}>
              <View style={styles.badgeDot} />
              <Text variant="captionMedium" color={colors.lime}>
                Keuangan bersama, lebih tenang
              </Text>
            </View>
            <Text variant="display" color={colors.white} style={styles.headline}>
              Satu dompet,{'\n'}cerita kita berdua.
            </Text>
            <Text variant="body" color={withAlpha(colors.white, 0.68)} style={styles.subhead}>
              Catat pemasukan, atur anggaran, dan capai target tabungan bersama orang yang kamu
              percaya.
            </Text>
          </View>

          <View style={styles.features}>
            {FEATURES.map((feature) => (
              <View key={feature.title} style={styles.feature}>
                <View style={styles.featureIcon}>
                  <Icon name={feature.icon} size={20} color={colors.lime} />
                </View>
                <View style={styles.featureText}>
                  <Text variant="bodySemibold" color={colors.white}>
                    {feature.title}
                  </Text>
                  <Text variant="caption" color={withAlpha(colors.white, 0.58)}>
                    {feature.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.footer}>
            <Button
              label="Mulai sekarang"
              variant="lime"
              icon="arrow-forward"
              iconPosition="right"
              onPress={() => router.push('/register')}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/login')}
              style={({ pressed }) => [styles.loginLink, pressed && styles.pressed]}>
              <Text variant="bodyMedium" color={withAlpha(colors.white, 0.7)}>
                Sudah punya akun?{' '}
              </Text>
              <Text variant="bodySemibold" color={colors.lime}>
                Masuk
              </Text>
            </Pressable>
            <Text variant="caption" color={withAlpha(colors.white, 0.38)} align="center">
              Dengan melanjutkan, kamu menyetujui ketentuan penggunaan Uangku.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.hero1,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 18,
    justifyContent: 'space-between',
  },
  glowTop: {
    position: 'absolute',
    top: -130,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 300,
    backgroundColor: withAlpha(colors.lime, 0.08),
  },
  glowBottom: {
    position: 'absolute',
    bottom: -160,
    left: -110,
    width: 360,
    height: 360,
    borderRadius: 360,
    backgroundColor: withAlpha(colors.primary, 0.14),
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hero: {
    marginTop: 42,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: withAlpha(colors.lime, 0.1),
    borderWidth: 1,
    borderColor: withAlpha(colors.lime, 0.18),
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 6,
    backgroundColor: colors.lime,
  },
  headline: {
    marginTop: 18,
  },
  subhead: {
    marginTop: 14,
    lineHeight: 23,
    maxWidth: 330,
  },
  features: {
    marginTop: 30,
    gap: 14,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: withAlpha(colors.white, 0.08),
    borderWidth: 1,
    borderColor: withAlpha(colors.white, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    gap: 1,
  },
  footer: {
    marginTop: 36,
    gap: 14,
  },
  loginLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
