import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius, withAlpha } from '@/theme';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (loading) return;
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Nama minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email belum benar.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi password belum sama.');
      return;
    }

    setLoading(true);
    try {
      const result = await signUp({ fullName, email, password });
      if (result.needsConfirmation) {
        setSentTo(email.trim().toLowerCase());
      }
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <Screen
        scroll
        padded
        header={<ScreenHeader title="Daftar" showBack />}
        contentContainerStyle={styles.content}>
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Icon name="mail-unread-outline" size={34} color={colors.primaryDark} />
          </View>
          <Text variant="h2" align="center">
            Cek email kamu
          </Text>
          <Text variant="body" color={colors.muted} align="center" style={styles.successBody}>
            Kami mengirim tautan verifikasi ke{' '}
            <Text variant="bodySemibold" color={colors.ink}>
              {sentTo}
            </Text>
            . Buka tautannya, lalu masuk ke Uangku.
          </Text>
          <Button
            label="Ke halaman masuk"
            onPress={() => router.replace('/login')}
            style={styles.successButton}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setSentTo(null)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text variant="bodyMedium" color={colors.muted}>
              Salah email?{' '}
            </Text>
            <Text variant="bodySemibold" color={colors.primaryDark}>
              Ubah
            </Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      padded
      header={<ScreenHeader title="Daftar" showBack />}
      contentContainerStyle={styles.content}>
      <View style={styles.brand}>
        <BrandMark size={54} />
      </View>
      <Text variant="h1">Buat akun Uangku</Text>
      <Text variant="body" color={colors.muted} style={styles.subtitle}>
        Gratis, tanpa kartu kredit. Mulai kelola keuangan bersama dalam hitungan menit.
      </Text>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
        <Input
          label="Nama lengkap"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Nama kamu"
          autoCapitalize="words"
          autoComplete="name"
          leftIcon="person-outline"
        />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          leftIcon="mail-outline"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Minimal 6 karakter"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          leftIcon="lock-closed-outline"
        />
        <Input
          label="Konfirmasi password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Ulangi password"
          secure
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          leftIcon="lock-closed-outline"
          returnKeyType="go"
          onSubmitEditing={() => void handleSubmit()}
        />
        <Button
          label="Buat akun"
          loading={loading}
          onPress={() => void handleSubmit()}
          style={styles.submit}
        />
        <Text variant="caption" color={colors.muted} align="center" style={styles.terms}>
          Dengan mendaftar, kamu menyetujui ketentuan penggunaan dan kebijakan privasi Uangku.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text variant="body" color={colors.muted}>
          Sudah punya akun?{' '}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/login')}
          style={({ pressed }) => [pressed && styles.pressed]}>
          <Text variant="bodySemibold" color={colors.primaryDark}>
            Masuk
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
  },
  brand: {
    marginBottom: 18,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 24,
  },
  form: {
    gap: 14,
  },
  submit: {
    marginTop: 6,
  },
  terms: {
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 26,
  },
  pressed: {
    opacity: 0.6,
  },
  successCard: {
    marginTop: 28,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    alignItems: 'center',
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: withAlpha(colors.primary, 0.12),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successBody: {
    marginTop: 8,
    lineHeight: 22,
  },
  successButton: {
    marginTop: 20,
    alignSelf: 'stretch',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
});
