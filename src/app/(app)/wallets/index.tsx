import { router } from 'expo-router';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { NoWalletState } from '@/components/no-wallet-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

export default function WalletsScreen() {
  const { wallets, activeWallet, setActiveWalletId, isRefetching, refetch } = useWallet();

  return (
    <Screen
      scroll
      padded
      header={<ScreenHeader title="Dompet" showBack />}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.primary}
        />
      }>
      <Card style={styles.intro}>
        <View style={styles.introIcon}>
          <Icon name="people" size={24} color={colors.primaryDark} />
        </View>
        <View style={styles.introText}>
          <Text variant="bodySemibold">Kelola uang bersama</Text>
          <Text variant="caption" color={colors.muted}>
            Setiap dompet punya kode undangan 6 karakter. Bagikan ke pasangan, keluarga, atau
            teman untuk mencatat bersama.
          </Text>
        </View>
      </Card>

      {wallets.length === 0 ? (
        <View style={styles.empty}>
          <NoWalletState />
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <Text variant="label" color={colors.muted} style={styles.sectionLabel}>
              DOMPET KAMU
            </Text>
            <View style={styles.list}>
              {wallets.map((wallet) => {
                const active = wallet.id === activeWallet?.id;
                return (
                  <Pressable
                    key={wallet.id}
                    accessibilityRole="button"
                    onPress={() => {
                      setActiveWalletId(wallet.id);
                      router.push(`/wallets/${wallet.id}`);
                    }}
                    style={({ pressed }) => [pressed && styles.pressed]}>
                    <Card style={[styles.walletCard, active && styles.walletCardActive]}>
                      <View style={[styles.walletIcon, active && styles.walletIconActive]}>
                        <Icon
                          name={wallet.role === 'owner' ? 'wallet' : 'people'}
                          size={22}
                          color={active ? colors.white : colors.primaryDark}
                        />
                      </View>
                      <View style={styles.walletText}>
                        <View style={styles.walletTitleRow}>
                          <Text variant="bodySemibold" numberOfLines={1} style={styles.walletName}>
                            {wallet.name}
                          </Text>
                          {active ? (
                            <View style={styles.activeBadge}>
                              <Text variant="captionMedium" color={colors.primaryDark}>
                                Aktif
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text variant="caption" color={colors.muted}>
                          {wallet.role === 'owner' ? 'Pemilik' : 'Anggota'} · {wallet.member_count}{' '}
                          anggota
                        </Text>
                      </View>
                      <Icon name="chevron-forward" size={18} color={colors.lineStrong} />
                    </Card>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.actions}>
            <Button
              label="Buat dompet baru"
              icon="add"
              onPress={() => router.push('/wallets/create')}
            />
            <Button
              label="Gabung dengan kode"
              variant="secondary"
              icon="people-outline"
              onPress={() => router.push('/wallets/join')}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  introIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: {
    flex: 1,
    gap: 2,
  },
  empty: {
    marginTop: 18,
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
  list: {
    gap: 10,
  },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  walletCardActive: {
    borderColor: withAlpha(colors.primary, 0.45),
    backgroundColor: colors.surface,
  },
  walletIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletIconActive: {
    backgroundColor: colors.primaryDark,
  },
  walletText: {
    flex: 1,
    minWidth: 0,
  },
  walletTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletName: {
    flexShrink: 1,
  },
  activeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  actions: {
    marginTop: 24,
    gap: 10,
  },
  pressed: {
    opacity: 0.75,
  },
});
