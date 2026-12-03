import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { getErrorMessage } from '@/lib/errors';
import { goBackOrHome } from '@/lib/navigation';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius } from '@/theme';

export default function ProfileEditScreen() {
  const { profile, user, updateProfile } = useAuth();
  const toast = useToast();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const email = profile?.email ?? user?.email ?? '';

  const handleSave = async () => {
    if (saving) return;
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Nama minimal 2 karakter.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(fullName);
      toast.show('Profil diperbarui.', 'success');
      goBackOrHome();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={
        <ScreenHeader
          title="Edit profil"
          subtitle="Nama yang tampil di dompet bersama"
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={styles.content}>
      <Card style={styles.preview}>
        <Avatar name={fullName || profile?.full_name} email={email} size={64} />
        <View style={styles.previewText}>
          <Text variant="h3" numberOfLines={1}>
            {fullName.trim() || 'Nama kamu'}
          </Text>
          <Text variant="caption" color={colors.muted} numberOfLines={1}>
            {email || 'Tanpa email'}
          </Text>
        </View>
      </Card>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}

        <Input
          label="Nama lengkap"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Nama kamu"
          autoCapitalize="words"
          autoComplete="name"
          maxLength={80}
          leftIcon="person-outline"
          returnKeyType="done"
          onSubmitEditing={() => void handleSave()}
        />

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Email
          </Text>
          <View style={styles.readonly}>
            <Icon name="mail-outline" size={19} color={colors.muted} />
            <Text variant="bodyMedium" color={colors.inkSoft} numberOfLines={1} style={styles.readonlyText}>
              {email || 'Tidak tersedia'}
            </Text>
            <View style={styles.lockBadge}>
              <Icon name="lock-closed" size={11} color={colors.muted} />
            </View>
          </View>
          <Text variant="caption" color={colors.muted} style={styles.hint}>
            Email dipakai untuk masuk dan tidak bisa diubah dari aplikasi.
          </Text>
        </View>

        <Button
          label="Simpan perubahan"
          icon="checkmark"
          loading={saving}
          onPress={() => void handleSave()}
          style={styles.submit}
        />
      </View>

      <Card style={styles.noteCard}>
        <View style={styles.noteIcon}>
          <Icon name="people-outline" size={19} color={colors.primaryDark} />
        </View>
        <Text variant="caption" color={colors.muted} style={styles.noteText}>
          Nama ini terlihat oleh anggota lain di dompet yang sama, misalnya pada daftar anggota dan
          catatan transaksi.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 4,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceMuted,
  },
  previewText: {
    flex: 1,
    minWidth: 0,
  },
  form: {
    marginTop: 20,
    gap: 18,
  },
  label: {
    marginBottom: 7,
  },
  readonly: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 14,
  },
  readonlyText: {
    flex: 1,
  },
  lockBadge: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    marginTop: 6,
  },
  submit: {
    marginTop: 4,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 24,
    backgroundColor: colors.surfaceMuted,
  },
  noteIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    flex: 1,
    lineHeight: 18,
  },
});
