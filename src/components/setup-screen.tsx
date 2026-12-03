import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, withAlpha } from '@/theme';

const STEPS = [
  {
    title: 'Buat project Supabase',
    body: 'Buka supabase.com, buat project baru, lalu tunggu database siap.',
  },
  {
    title: 'Jalankan SQL migrasi',
    body: 'Buka SQL Editor, tempel isi supabase/migrations/0001_init.sql, lalu Run.',
  },
  {
    title: 'Isi file .env',
    body: 'Salin URL dan publishable key dari Project Settings → API ke .env.',
  },
];

export function SetupScreen() {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.hero1, colors.hero2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <BrandMark size={58} light />
          <Text variant="h1" color={colors.white} style={styles.title}>
            Siapkan backend dulu
          </Text>
          <Text variant="body" color={withAlpha(colors.white, 0.7)} style={styles.subtitle}>
            Uangku membutuhkan Supabase untuk autentikasi dan data dompet bersama. Tiga langkah
            singkat sebelum aplikasi bisa dipakai.
          </Text>

          <View style={styles.steps}>
            {STEPS.map((step, index) => (
              <View key={step.title} style={styles.step}>
                <View style={styles.number}>
                  <Text variant="bodySemibold" color={colors.hero1}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.stepText}>
                  <Text variant="bodySemibold" color={colors.white}>
                    {step.title}
                  </Text>
                  <Text variant="caption" color={withAlpha(colors.white, 0.62)} style={styles.stepBody}>
                    {step.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.codeCard}>
            <View style={styles.codeHeader}>
              <Icon name="terminal-outline" size={15} color={colors.lime} />
              <Text variant="captionMedium" color={colors.lime}>
                .env
              </Text>
            </View>
            <Text variant="caption" color={withAlpha(colors.white, 0.85)} style={styles.code}>
              EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co{'\n'}
              EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
            </Text>
          </View>

          <Text variant="caption" color={withAlpha(colors.white, 0.5)} style={styles.footer}>
            Setelah mengisi .env, hentikan dev server lalu jalankan ulang dengan cache bersih:
            {'\n'}npx expo start -c
          </Text>
        </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    top: -120,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 300,
    backgroundColor: withAlpha(colors.lime, 0.08),
  },
  title: {
    marginTop: 20,
  },
  subtitle: {
    marginTop: 8,
    lineHeight: 22,
  },
  steps: {
    marginTop: 24,
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    gap: 12,
  },
  number: {
    width: 28,
    height: 28,
    borderRadius: 28,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
    paddingTop: 2,
  },
  stepBody: {
    marginTop: 2,
    lineHeight: 18,
  },
  codeCard: {
    marginTop: 26,
    borderRadius: 14,
    backgroundColor: withAlpha(colors.white, 0.08),
    borderWidth: 1,
    borderColor: withAlpha(colors.white, 0.12),
    padding: 14,
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  code: {
    fontFamily: 'monospace',
    lineHeight: 19,
  },
  footer: {
    marginTop: 18,
    lineHeight: 18,
  },
});
