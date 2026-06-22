import { IconSymbol } from '@/components/ui/icon-symbol';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FilterService } from '@/lib/services/filter-service';
import { useFilterStore } from '@/lib/store/filter-store';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const FilterChips: React.FC = () => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const filters = useFilterStore();
  const summary = FilterService.getFilterSummary(filters);

  if (summary.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {summary.map((text, index) => (
          <View
            key={index}
            style={[
              styles.chip,
              { backgroundColor: colors.backgroundSecondary, borderColor: colors.cardBorder },
            ]}
          >
            <Text style={[Typography.caption1, { color: colors.text }]}>{text}</Text>
          </View>
        ))}
        <TouchableOpacity
          style={[
            styles.clearChip,
            { backgroundColor: colors.error + '20', borderColor: colors.error },
          ]}
          onPress={filters.clearFilters}
        >
          <Text style={[Typography.caption1, { color: colors.error }]}>Clear All</Text>
          <IconSymbol name="xmark" size={12} color={colors.error} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  clearChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
});
