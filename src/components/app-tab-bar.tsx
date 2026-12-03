import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius, shadows, withAlpha } from '@/theme';

interface TabMeta {
  label: string;
  icon: IconName;
  activeIcon: IconName;
}

const TAB_META: Record<string, TabMeta> = {
  index: { label: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  transactions: { label: 'Transaksi', icon: 'swap-horizontal-outline', activeIcon: 'swap-horizontal' },
  plan: { label: 'Rencana', icon: 'flag-outline', activeIcon: 'flag' },
  profile: { label: 'Profil', icon: 'person-outline', activeIcon: 'person' },
};

export function AppTabBar({ state, descriptors, insets, navigateToTab }: BottomTabBarProps) {
  const routes = state.routes;
  const left = routes.slice(0, 2);
  const right = routes.slice(2);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {left.map((route) => (
          <TabItem
            key={route.key}
            route={route}
            focused={state.routes[state.index]?.key === route.key}
            options={descriptors[route.key]?.options}
            onPress={() => navigateToTab(route.key)}
          />
        ))}

        <View style={styles.fabSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah transaksi"
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
              router.push('/transaction/new');
            }}
            style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}>
            <Icon name="add" size={30} color={colors.hero1} />
          </Pressable>
        </View>

        {right.map((route) => (
          <TabItem
            key={route.key}
            route={route}
            focused={state.routes[state.index]?.key === route.key}
            options={descriptors[route.key]?.options}
            onPress={() => navigateToTab(route.key)}
          />
        ))}
      </View>
    </View>
  );
}

interface TabItemProps {
  route: BottomTabBarProps['state']['routes'][number];
  focused: boolean;
  options: BottomTabBarProps['descriptors'][string]['options'] | undefined;
  onPress: () => void;
}

function TabItem({ route, focused, options, onPress }: TabItemProps) {
  const meta = TAB_META[route.name] ?? {
    label: typeof options?.title === 'string' ? options.title : route.name,
    icon: 'ellipse-outline' as IconName,
    activeIcon: 'ellipse' as IconName,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={meta.label}
      onPress={onPress}
      style={styles.tab}>
      <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
        <Icon
          name={focused ? meta.activeIcon : meta.icon}
          size={21}
          color={focused ? colors.primaryDark : colors.muted}
        />
      </View>
      <Text
        variant="captionMedium"
        color={focused ? colors.primaryDark : colors.muted}
        style={styles.label}
        numberOfLines={1}>
        {meta.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.line,
    paddingTop: 9,
    paddingBottom: 7,
    paddingHorizontal: 6,
    ...shadows.floating,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 2,
  },
  iconWrap: {
    width: 38,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: withAlpha(colors.primary, 0.12),
  },
  label: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  fabSlot: {
    width: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 22,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    borderWidth: 4,
    borderColor: colors.surface,
    ...shadows.floating,
  },
  fabPressed: {
    transform: [{ scale: 0.94 }],
  },
});
