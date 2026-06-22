import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { TrendData } from '@/lib/services/analytics-service';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface TrendCardProps {
  title: string;
  trend: TrendData;
}

export const TrendCard: React.FC<TrendCardProps> = ({ title, trend }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  const trendColor = trend.isIncrease ? colors.error : colors.success;
  const trendIcon = trend.isIncrease ? 'arrow.up' : 'arrow.down';
  const trendText = trend.isIncrease ? 'more' : 'less';

  return (
    <Card>
      <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
        {title.toUpperCase()}
      </Text>
      
      <View style={styles.trendRow}>
        <View style={styles.trendLeft}>
          <Text style={[Typography.title2, { color: colors.text }]}>
            ₹{trend.current.toFixed(2)}
          </Text>
          <View style={styles.trendIndicator}>
            <View style={[styles.trendBadge, { backgroundColor: trendColor + '20' }]}>
              <IconSymbol name={trendIcon} size={12} color={trendColor} />
              <Text style={[Typography.caption1, { color: trendColor, marginLeft: Spacing.xs }]}>
                {trend.percentage.toFixed(1)}%
              </Text>
            </View>
            <Text style={[Typography.caption1, { color: colors.textSecondary, marginLeft: Spacing.xs }]}>
              {trendText} than last {title.toLowerCase()}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

      <View style={styles.comparisonRow}>
        <View>
          <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
            Previous {title}
          </Text>
          <Text style={[Typography.subheadline, { color: colors.text }]}>
            ₹{trend.previous.toFixed(2)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
            Difference
          </Text>
          <Text style={[Typography.subheadline, { color: trendColor }]}>
            ₹{Math.abs(trend.current - trend.previous).toFixed(2)}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  trendRow: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  trendLeft: {
    gap: Spacing.sm,
  },
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
