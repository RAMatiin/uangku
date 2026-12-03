import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius, withAlpha } from '@/theme';

interface NoWalletStateProps {
  title?: string;
  description?: string;
}

export function NoWalletState({
  title = 'Belum ada dompet',
  description = 'Buat dompet baru atau gabung dengan kode undangan untuk mulai mencatat keuangan bersama.',
}: NoWalletStateProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.illustration}>
        <View style={styles.circleLarge} />
        <View style={styles.circleSmall} />
        <View style={styles.wallet}>
          <Icon name="wallet" size={42} color={colors.hero1} />
        </View>
      </View>
      <Text variant="h2" align="center">
        {title}
      </Text>
      <Text variant="body" color={colors.muted} align="center" style={styles.description}>
        {description}
      </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    alignItems: 'center',
  },
  illustration: {
    width: 120,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  circleLarge: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 96,
    backgroundColor: colors.primarySoft,
  },
  circleSmall: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 44,
    backgroundColor: withAlpha(colors.lime, 0.45),
    right: 10,
    top: 4,
  },
  wallet: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-6deg' }],
  },
  description: {
    marginTop: 8,
    maxWidth: 300,
  },
  actions: {
    alignSelf: 'stretch',
    gap: 10,
    marginTop: 20,
  },
});
