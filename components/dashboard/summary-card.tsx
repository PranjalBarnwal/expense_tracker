import { Card } from '@/components/ui/card';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

interface SummaryCardProps {
  title: string;
  amount: number;
  count?: number;
  subtitle?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ 
  title, 
  amount, 
  count,
  subtitle 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  return (
    <Card style={styles.card}>
      <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
        {title.toUpperCase()}
      </Text>
      <Text style={[Typography.title1, { color: colors.text, marginTop: Spacing.xs }]}>
        ₹{amount.toFixed(2)}
      </Text>
      {count !== undefined && (
        <Text style={[Typography.caption1, { color: colors.textSecondary, marginTop: Spacing.xs }]}>
          {count} {count === 1 ? 'transaction' : 'transactions'}
        </Text>
      )}
      {subtitle && (
        <Text style={[Typography.caption1, { color: colors.textSecondary, marginTop: Spacing.xs }]}>
          {subtitle}
        </Text>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
  },
});
