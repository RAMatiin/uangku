import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/button';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';
import { colors } from '@/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (loading) return;
    setError(null);

    if (!email.trim() || !password) {
      setError('Isi email dan password dulu ya.');
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      toast.show('Selamat datang kembali!', 'success');
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      scroll
      padded
      header={<ScreenHeader title="Masuk" showBack />}
      contentContainerStyle={styles.content}>
      <View style={styles.brand}>
        <BrandMark size={54} />
      </View>
      <Text variant="h1">Selamat datang kembali</Text>
      <Text variant="body" color={colors.muted} style={styles.subtitle}>
        Masuk untuk lanjut mengelola dompet bersama kamu.
      </Text>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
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
          placeholder="Masukkan password"
          secure
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          leftIcon="lock-closed-outline"
          returnKeyType="go"
          onSubmitEditing={() => void handleSubmit()}
        />
        <Button
          label="Masuk"
          loading={loading}
          onPress={() => void handleSubmit()}
          style={styles.submit}
        />
      </View>

      <View style={styles.footer}>
        <Text variant="body" color={colors.muted}>
          Belum punya akun?{' '}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/register')}
          style={({ pressed }) => [pressed && styles.pressed]}>
          <Text variant="bodySemibold" color={colors.primaryDark}>
            Daftar gratis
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
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
  pressed: {
    opacity: 0.6,
  },
});
