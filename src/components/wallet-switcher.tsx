import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BottomSheet } from '@/components/bottom-sheet';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

interface WalletSwitcherProps {
  tone?: 'light' | 'dark';
}

export function WalletSwitcher({ tone = 'light' }: WalletSwitcherProps) {
  const { wallets, activeWallet, setActiveWalletId } = useWallet();
  const [open, setOpen] = useState(false);
  const dark = tone === 'dark';

  if (!activeWallet) return null;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ganti dompet"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.chip,
          dark ? styles.chipDark : styles.chipLight,
          pressed && styles.pressed,
        ]}>
        <View style={[styles.chipIcon, dark ? styles.chipIconDark : styles.chipIconLight]}>
          <Icon name="wallet" size={14} color={dark ? colors.hero1 : colors.primaryDark} />
        </View>
        <Text
          variant="bodySemibold"
          color={dark ? colors.white : colors.ink}
          numberOfLines={1}
          style={styles.chipLabel}>
          {activeWallet.name}
        </Text>
        <Icon name="chevron-down" size={14} color={dark ? withAlpha(colors.white, 0.75) : colors.muted} />
      </Pressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Pilih dompet">
        <View style={styles.list}>
          {wallets.map((wallet) => {
            const active = wallet.id === activeWallet.id;
            return (
              <Pressable
                key={wallet.id}
                accessibilityRole="button"
                onPress={() => {
                  setActiveWalletId(wallet.id);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.row,
                  active && styles.rowActive,
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.walletIcon, active && styles.walletIconActive]}>
                  <Icon
                    name={wallet.role === 'owner' ? 'wallet' : 'people'}
                    size={19}
                    color={active ? colors.primaryDark : colors.inkSoft}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text variant="bodySemibold" numberOfLines={1}>
                    {wallet.name}
                  </Text>
                  <Text variant="caption" color={colors.muted}>
                    {wallet.role === 'owner' ? 'Pemilik' : 'Anggota'} · {wallet.member_count} anggota
                  </Text>
                </View>
                {active ? <Icon name="checkmark-circle" size={22} color={colors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
        <Button
          label="Kelola dompet"
          variant="soft"
          icon="settings-outline"
          onPress={() => {
            setOpen(false);
            router.push('/wallets');
          }}
          style={styles.manage}
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    maxWidth: 230,
  },
  chipLight: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipDark: {
    backgroundColor: withAlpha(colors.white, 0.12),
    borderWidth: 1,
    borderColor: withAlpha(colors.white, 0.16),
  },
  chipIcon: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipIconLight: {
    backgroundColor: colors.primarySoft,
  },
  chipIconDark: {
    backgroundColor: colors.lime,
  },
  chipLabel: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.75,
  },
  list: {
    gap: 8,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  rowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  walletIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletIconActive: {
    backgroundColor: colors.white,
  },
  rowText: {
    flex: 1,
  },
  manage: {
    marginTop: 4,
  },
});
