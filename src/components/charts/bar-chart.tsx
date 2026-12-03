import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/text';
import { colors, radius } from '@/theme';

export interface BarChartDatum {
  label: string;
  income: number;
  expense: number;
}

interface BarChartProps {
  data: BarChartDatum[];
  height?: number;
}

export function BarChart({ data, height = 128 }: BarChartProps) {
  const max = Math.max(
    1,
    ...data.flatMap((item) => [item.income, item.expense])
  );

  return (
    <View>
      <View style={[styles.chart, { height }]}>
        {data.map((item) => {
          const incomeHeight = Math.max(3, (item.income / max) * height);
          const expenseHeight = Math.max(3, (item.expense / max) * height);
          return (
            <View key={item.label} style={styles.group}>
              <View style={styles.bars}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: incomeHeight,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    {
                      height: expenseHeight,
                      backgroundColor: colors.expense,
                    },
                  ]}
                />
              </View>
              <Text variant="caption" color={colors.muted} style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text variant="caption" color={colors.muted}>
            Pemasukan
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.expense }]} />
          <Text variant="caption" color={colors.muted}>
            Pengeluaran
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
    paddingTop: 8,
  },
  group: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: '100%',
  },
  bar: {
    width: 9,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  label: {
    marginTop: 8,
    fontSize: 10.5,
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 14,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 8,
  },
});
