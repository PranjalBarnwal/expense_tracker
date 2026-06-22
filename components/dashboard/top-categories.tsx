import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CategorySummary } from '@/lib/services/analytics-service';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface TopCategoriesProps {
  categories: CategorySummary[];
}

const CATEGORY_COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
];

export const TopCategories: React.FC<TopCategoriesProps> = ({ categories }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  if (categories.length === 0) {
    return (
      <Card>
        <Text style={[Typography.headline, { color: colors.text }]}>
          Top Categories
        </Text>
        <Text style={[Typography.subheadline, { color: colors.textSecondary, marginTop: Spacing.sm }]}>
          No expenses yet
        </Text>
      </Card>
    );
  }

  return (
    <Card>
      <Text style={[Typography.headline, { color: colors.text, marginBottom: Spacing.md }]}>
        Top Categories
      </Text>

      {categories.map((cat, index) => (
        <View key={cat.category} style={styles.categoryItem}>
          <View style={styles.categoryInfo}>
            <View
              style={[
                styles.colorDot,
                { backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] },
              ]}
            />
            <View style={styles.categoryText}>
              <Text style={[Typography.callout, { color: colors.text }]}>
                {cat.category}
              </Text>
              <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
                {cat.count} {cat.count === 1 ? 'transaction' : 'transactions'}
              </Text>
            </View>
          </View>
          
          <View style={styles.categoryAmount}>
            <Text style={[Typography.callout, { color: colors.text, fontWeight: '600' }]}>
              ₹{cat.amount.toFixed(2)}
            </Text>
            <View style={styles.percentageBadge}>
              <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
                {cat.percentage.toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  categoryText: {
    flex: 1,
  },
  categoryAmount: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  percentageBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
});
