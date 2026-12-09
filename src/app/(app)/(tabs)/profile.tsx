import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { confirmAction, showAlert } from '@/lib/dialogs';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

interface MenuRowProps {
  icon: IconName;
  label: string;
  description: string;
  color: string;
  soft: string;
  onPress: () => void;
}

export default function ProfileScreen() {
  const { profile, user, signOut } = useAuth();
  const { wallets, activeWallet } = useWallet();
  const toast = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast.show('Kamu sudah keluar.', 'info');
    } catch (error) {
      toast.show(getErrorMessage(error), 'error');
    } finally {
      setSigningOut(false);
    }
  };

  const confirmSignOut = () => {
    confirmAction({
      title: 'Keluar dari Uangku?',
      message: 'Kamu bisa masuk lagi kapan saja dengan akun yang sama.',
      confirmLabel: 'Keluar',
      destructive: true,
      onConfirm: () => void handleSignOut(),
    });
  };

  return (
    <Screen scroll padded tabbed header={<ScreenHeader title="Profil" large />}>
      <Card style={styles.userCard}>
        <View style={styles.userRow}>
          <Avatar name={profile?.full_name} email={profile?.email} size={58} />
          <View style={styles.userText}>
            <Text variant="h3" numberOfLines={1}>
              {profile?.full_name || 'Pengguna Uangku'}
            </Text>
            <Text variant="caption" color={colors.muted} numberOfLines={1}>
              {profile?.email ?? user?.email ?? 'Tanpa email'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profil"
            onPress={() => router.push('/profile-edit')}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
            <Icon name="create-outline" size={19} color={colors.inkSoft} />
          </Pressable>
        </View>
      </Card>

      <View style={styles.section}>
        <Text variant="label" color={colors.muted} style={styles.sectionLabel}>
          DOMPET AKTIF
        </Text>
        {activeWallet ? (
          <Card style={styles.walletCard}>
            <View style={styles.walletRow}>
              <View style={styles.walletIcon}>
                <Icon name="wallet" size={22} color={colors.primaryDark} />
              </View>
              <View style={styles.userText}>
                <Text variant="bodySemibold" numberOfLines={1}>
                  {activeWallet.name}
                </Text>
                <Text variant="caption" color={colors.muted}>
                  {activeWallet.role === 'owner' ? 'Pemilik' : 'Anggota'} · {activeWallet.member_count}{' '}
                  anggota
                </Text>
              </View>
              <Button
                label="Kelola"
                size="sm"
                variant="soft"
                fullWidth={false}
                onPress={() => router.push('/wallets')}
              />
            </View>
            {wallets.length > 1 ? (
              <Text variant="caption" color={colors.muted} style={styles.walletHint}>
                Kamu punya {wallets.length} dompet. Ganti dompet aktif dari tombol kelola atau
                beranda.
              </Text>
            ) : null}
          </Card>
        ) : (
          <Card style={styles.emptyWallet}>
            <View style={styles.walletIcon}>
              <Icon name="wallet-outline" size={22} color={colors.primaryDark} />
            </View>
            <View style={styles.userText}>
              <Text variant="bodySemibold">Belum ada dompet</Text>
              <Text variant="caption" color={colors.muted}>
                Buat dompet baru atau gabung dengan kode undangan.
              </Text>
            </View>
            <Button
              label="Atur"
              size="sm"
              variant="soft"
              fullWidth={false}
              onPress={() => router.push('/wallets')}
            />
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <Text variant="label" color={colors.muted} style={styles.sectionLabel}>
          PENGATURAN
        </Text>
        <Card padded={false} style={styles.menuCard}>
          <MenuRow
            icon="wallet-outline"
            label="Dompet saya"
            description="Kelola anggota dan kode undangan"
            color={colors.primaryDark}
            soft={colors.primarySoft}
            onPress={() => router.push('/wallets')}
          />
          <MenuRow
            icon="pricetags-outline"
            label="Kategori"
            description="Atur kategori pemasukan dan pengeluaran"
            color={colors.warning}
            soft={colors.warningSoft}
            onPress={() => router.push('/categories')}
          />
          <MenuRow
            icon="bar-chart-outline"
            label="Laporan"
            description="Lihat ringkasan dan grafik keuangan"
            color={colors.info}
            soft={colors.infoSoft}
            onPress={() => router.push('/reports')}
          />
          <MenuRow
            icon="information-circle-outline"
            label="Tentang Uangku"
            description={`Versi ${version} · Keuangan bersama`}
            color={colors.purple}
            soft={colors.purpleSoft}
            onPress={() =>
              showAlert(
                'Uangku',
                'Aplikasi pencatatan keuangan bersama untuk pasangan, keluarga, dan tim kecil. Dibuat dengan Expo dan Supabase.',
                'Tutup'
              )
            }
            last
          />
        </Card>
      </View>

      <Button
        label="Keluar dari akun"
        variant="secondary"
        icon="log-out-outline"
        loading={signingOut}
        onPress={confirmSignOut}
        style={styles.signOut}
        textStyle={{ color: colors.danger }}
      />
      <Text variant="caption" color={colors.muted} align="center" style={styles.version}>
        Uangku v{version}
      </Text>
    </Screen>
  );
}

function MenuRow({ icon, label, description, color, soft, onPress, last }: MenuRowProps & { last?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && styles.pressed]}>
      <View style={[styles.menuIcon, { backgroundColor: soft }]}>
        <Icon name={icon} size={19} color={color} />
      </View>
      <View style={styles.userText}>
        <Text variant="bodySemibold">{label}</Text>
        <Text variant="caption" color={colors.muted} numberOfLines={1}>
          {description}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.lineStrong} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  userCard: {
    marginTop: 4,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userText: {
    flex: 1,
    minWidth: 0,
  },
  editButton: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  section: {
    marginTop: 24,
  },
  sectionLabel: {
    letterSpacing: 0.8,
    fontSize: 11,
    marginBottom: 8,
    marginLeft: 2,
  },
  walletCard: {
    gap: 10,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  walletIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletHint: {
    paddingLeft: 58,
  },
  emptyWallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuCard: {
    paddingVertical: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOut: {
    marginTop: 26,
    borderColor: withAlpha(colors.danger, 0.2),
  },
  version: {
    marginTop: 12,
  },
});
