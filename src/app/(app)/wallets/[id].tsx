import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { BottomSheet } from '@/components/bottom-sheet';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import {
  useDeleteWallet,
  useLeaveWallet,
  useRegenerateInviteCode,
  useRemoveWalletMember,
  useUpdateWallet,
} from '@/hooks/mutations';
import { useMembers } from '@/hooks/queries';
import { shortDateLabel } from '@/lib/dates';
import { getErrorMessage } from '@/lib/errors';
import { goHome } from '@/lib/navigation';
import { useAuth } from '@/providers/auth-provider';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

export default function WalletDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const walletId = typeof params.id === 'string' ? params.id : undefined;
  const { user } = useAuth();
  const { wallets, activeWallet, setActiveWalletId } = useWallet();
  const wallet = wallets.find((item) => item.id === walletId);
  const membersQuery = useMembers(walletId);
  const updateWallet = useUpdateWallet();
  const regenerate = useRegenerateInviteCode();
  const removeMember = useRemoveWalletMember();
  const leaveWallet = useLeaveWallet();
  const deleteWallet = useDeleteWallet();
  const toast = useToast();

  const [renameOpen, setRenameOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!wallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Dompet" showBack />}>
        <EmptyState
          icon="wallet-outline"
          title="Dompet tidak ditemukan"
          description="Dompet ini mungkin sudah dihapus atau kamu tidak lagi menjadi anggotanya."
          action={<Button label="Kembali ke daftar dompet" onPress={() => router.replace('/wallets')} />}
        />
      </Screen>
    );
  }

  const isOwner = wallet.role === 'owner';
  const isActive = activeWallet?.id === wallet.id;
  const members = membersQuery.data ?? [];

  const openRename = () => {
    setNameDraft(wallet.name);
    setError(null);
    setRenameOpen(true);
  };

  const handleRename = async () => {
    if (updateWallet.isPending) return;
    setError(null);
    if (nameDraft.trim().length < 2) {
      setError('Nama dompet minimal 2 karakter.');
      return;
    }
    try {
      await updateWallet.mutateAsync({ walletId: wallet.id, name: nameDraft });
      setRenameOpen(false);
      toast.show('Nama dompet diperbarui.', 'success');
    } catch (renameError) {
      setError(getErrorMessage(renameError));
    }
  };

  const copyCode = async () => {
    if (!wallet.invite_code) return;
    await Clipboard.setStringAsync(wallet.invite_code);
    toast.show('Kode undangan disalin.', 'success');
  };

  const shareCode = async () => {
    if (!wallet.invite_code) return;
    try {
      await Share.share({
        message: `Ayo gabung ke dompet "${wallet.name}" di Uangku. Kode undangan: ${wallet.invite_code}`,
      });
    } catch {
      // Sharing can be cancelled by the user.
    }
  };

  const confirmRegenerate = () => {
    Alert.alert(
      'Ganti kode undangan?',
      'Kode lama tidak akan bisa dipakai lagi. Anggota yang sudah bergabung tetap aman.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ganti kode',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await regenerate.mutateAsync(wallet.id);
                toast.show('Kode undangan baru dibuat.', 'success');
              } catch (regenerateError) {
                toast.show(getErrorMessage(regenerateError), 'error');
              }
            })();
          },
        },
      ]
    );
  };

  const confirmRemoveMember = (userId: string, name: string) => {
    Alert.alert('Keluarkan anggota?', `${name} tidak akan bisa mengakses dompet ini lagi.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluarkan',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await removeMember.mutateAsync({ walletId: wallet.id, userId });
              toast.show('Anggota dikeluarkan.', 'info');
            } catch (removeError) {
              toast.show(getErrorMessage(removeError), 'error');
            }
          })();
        },
      },
    ]);
  };

  const confirmLeave = () => {
    Alert.alert('Keluar dari dompet?', 'Kamu tidak akan bisa melihat transaksi dompet ini lagi.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await leaveWallet.mutateAsync(wallet.id);
              toast.show('Kamu keluar dari dompet.', 'info');
              goHome();
            } catch (leaveError) {
              toast.show(getErrorMessage(leaveError), 'error');
            }
          })();
        },
      },
    ]);
  };

  const confirmDelete = () => {
    Alert.alert(
      'Hapus dompet?',
      'Semua transaksi, anggaran, target, dan utang di dompet ini akan dihapus permanen.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus permanen',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteWallet.mutateAsync(wallet.id);
                toast.show('Dompet dihapus.', 'info');
                goHome();
              } catch (deleteError) {
                toast.show(getErrorMessage(deleteError), 'error');
              }
            })();
          },
        },
      ]
    );
  };

  return (
    <Screen
      scroll
      padded
      header={
        <ScreenHeader
          title={wallet.name}
          subtitle={isOwner ? 'Dompet milikmu' : 'Dompet bersama'}
          showBack
          right={
            isOwner ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ubah nama dompet"
                onPress={openRename}
                style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
                <Icon name="create-outline" size={19} color={colors.inkSoft} />
              </Pressable>
            ) : undefined
          }
        />
      }>
      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryIcon}>
            <Icon name="wallet" size={24} color={colors.primaryDark} />
          </View>
          <View style={styles.summaryText}>
            <Text variant="h3" numberOfLines={1}>
              {wallet.name}
            </Text>
            <Text variant="caption" color={colors.muted}>
              {isOwner ? 'Pemilik' : 'Anggota'} · {wallet.member_count} anggota
              {wallet.created_at ? ` · dibuat ${shortDateLabel(wallet.created_at.slice(0, 10))}` : ''}
            </Text>
          </View>
          <View style={[styles.roleBadge, isOwner ? styles.roleOwner : styles.roleMember]}>
            <Text variant="captionMedium" color={isOwner ? colors.hero1 : colors.inkSoft}>
              {isOwner ? 'OWNER' : 'MEMBER'}
            </Text>
          </View>
        </View>
        {!isActive ? (
          <Button
            label="Jadikan dompet aktif"
            variant="soft"
            size="sm"
            icon="checkmark-circle-outline"
            onPress={() => {
              setActiveWalletId(wallet.id);
              toast.show('Dompet aktif diganti.', 'success');
            }}
            style={styles.activeButton}
          />
        ) : (
          <View style={styles.activeRow}>
            <Icon name="checkmark-circle" size={16} color={colors.income} />
            <Text variant="caption" color={colors.income}>
              Dompet ini sedang aktif
            </Text>
          </View>
        )}
      </Card>

      <View style={styles.section}>
        <SectionHeader title="Kode undangan" icon="key-outline" />
        {isOwner && wallet.invite_code ? (
          <Card style={styles.inviteCard}>
            <View style={styles.inviteTop}>
              <View>
                <Text variant="caption" color={colors.muted}>
                  Bagikan kode ini ke orang yang kamu percaya
                </Text>
                <Text variant="heroSmall" style={styles.code}>
                  {wallet.invite_code}
                </Text>
              </View>
              <View style={styles.inviteActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Salin kode"
                  onPress={() => void copyCode()}
                  style={({ pressed }) => [styles.inviteButton, pressed && styles.pressed]}>
                  <Icon name="copy-outline" size={19} color={colors.primaryDark} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bagikan kode"
                  onPress={() => void shareCode()}
                  style={({ pressed }) => [styles.inviteButton, pressed && styles.pressed]}>
                  <Icon name="share-outline" size={19} color={colors.primaryDark} />
                </Pressable>
              </View>
            </View>
            <View style={styles.inviteFooter}>
              <Text variant="caption" color={colors.muted} style={styles.inviteHint}>
                Kode berlaku sampai kamu menggantinya.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={confirmRegenerate}
                style={({ pressed }) => [pressed && styles.pressed]}>
                <Text variant="captionMedium" color={colors.primaryDark}>
                  Ganti kode
                </Text>
              </Pressable>
            </View>
          </Card>
        ) : (
          <Card style={styles.memberInfo}>
            <Icon name="lock-closed-outline" size={20} color={colors.muted} />
            <Text variant="caption" color={colors.muted} style={styles.memberInfoText}>
              Hanya pemilik dompet yang bisa melihat dan membagikan kode undangan. Minta kode ke
              pemilik jika ingin mengundang anggota baru.
            </Text>
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title={`Anggota (${members.length})`} icon="people-outline" />
        <Card padded={false} style={styles.membersCard}>
          {members.map((member, index) => {
            const name = member.profile?.full_name || 'Anggota Uangku';
            const email = member.profile?.email ?? '';
            const canRemove = isOwner && member.user_id !== user?.id && member.role !== 'owner';
            return (
              <View
                key={member.user_id}
                style={[styles.memberRow, index < members.length - 1 && styles.memberDivider]}>
                <Avatar name={name} email={email} size={42} />
                <View style={styles.memberText}>
                  <View style={styles.memberNameRow}>
                    <Text variant="bodySemibold" numberOfLines={1} style={styles.memberName}>
                      {name}
                      {member.user_id === user?.id ? ' (kamu)' : ''}
                    </Text>
                    {member.role === 'owner' ? (
                      <View style={styles.ownerBadge}>
                        <Text variant="captionMedium" color={colors.primaryDark}>
                          Pemilik
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  {email ? (
                    <Text variant="caption" color={colors.muted} numberOfLines={1}>
                      {email}
                    </Text>
                  ) : null}
                </View>
                {canRemove ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Keluarkan ${name}`}
                    hitSlop={8}
                    disabled={removeMember.isPending}
                    onPress={() => confirmRemoveMember(member.user_id, name)}
                    style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}>
                    <Icon name="person-remove-outline" size={18} color={colors.danger} />
                  </Pressable>
                ) : null}
              </View>
            );
          })}
          {membersQuery.isLoading ? (
            <View style={styles.memberLoading}>
              <Text variant="caption" color={colors.muted}>
                Memuat anggota...
              </Text>
            </View>
          ) : null}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Zona berbahaya" icon="warning-outline" />
        <Card style={styles.dangerCard}>
          <Text variant="bodySemibold">{isOwner ? 'Hapus dompet ini' : 'Keluar dari dompet'}</Text>
          <Text variant="caption" color={colors.muted} style={styles.dangerText}>
            {isOwner
              ? 'Semua data di dompet ini akan hilang permanen, termasuk transaksi dan anggota.'
              : 'Kamu akan kehilangan akses ke seluruh catatan di dompet ini.'}
          </Text>
          <Button
            label={isOwner ? 'Hapus dompet' : 'Keluar dari dompet'}
            variant="secondary"
            icon={isOwner ? 'trash-outline' : 'log-out-outline'}
            textStyle={{ color: colors.danger }}
            loading={isOwner ? deleteWallet.isPending : leaveWallet.isPending}
            onPress={isOwner ? confirmDelete : confirmLeave}
            style={styles.dangerButton}
          />
        </Card>
      </View>

      <BottomSheet visible={renameOpen} onClose={() => setRenameOpen(false)} title="Ubah nama dompet">
        <View style={styles.renameForm}>
          {error ? (
            <Text variant="caption" color={colors.danger}>
              {error}
            </Text>
          ) : null}
          <Input
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Nama dompet"
            autoFocus
            maxLength={60}
            leftIcon="wallet-outline"
          />
          <Button
            label="Simpan nama"
            loading={updateWallet.isPending}
            onPress={() => void handleRename()}
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  summaryCard: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: {
    flex: 1,
    minWidth: 0,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  roleOwner: {
    backgroundColor: colors.lime,
  },
  roleMember: {
    backgroundColor: colors.surfaceAlt,
  },
  activeButton: {
    alignSelf: 'flex-start',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  section: {
    marginTop: 24,
  },
  inviteCard: {
    gap: 14,
  },
  inviteTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  code: {
    letterSpacing: 4,
    marginTop: 4,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: 8,
  },
  inviteButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  inviteHint: {
    flex: 1,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.surfaceMuted,
  },
  memberInfoText: {
    flex: 1,
    lineHeight: 18,
  },
  membersCard: {
    paddingVertical: 2,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  memberDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  memberText: {
    flex: 1,
    minWidth: 0,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberName: {
    flexShrink: 1,
  },
  ownerBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  removeButton: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberLoading: {
    padding: 14,
  },
  dangerCard: {
    gap: 4,
    borderColor: withAlpha(colors.danger, 0.16),
  },
  dangerText: {
    marginTop: 2,
    lineHeight: 18,
  },
  dangerButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    borderColor: withAlpha(colors.danger, 0.24),
  },
  renameForm: {
    gap: 12,
  },
});
