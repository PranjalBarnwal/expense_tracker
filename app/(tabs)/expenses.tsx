import { FilterBottomSheet } from '@/components/filters/filter-bottom-sheet';
import { FilterChips } from '@/components/filters/filter-chips';
import { Card } from '@/components/ui/card';
import { FAB } from '@/components/ui/fab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FilterService } from '@/lib/services/filter-service';
import { useExpenseStore } from '@/lib/store/expense-store';
import { useFilterStore } from '@/lib/store/filter-store';
import dayjs from 'dayjs';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, TextInput as RNTextInput, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExpensesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, fetchExpenses, loading } = useExpenseStore();
  const { searchQuery, setSearchQuery, hasActiveFilters } = useFilterStore();
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const filters = useFilterStore();

  // Apply filters to expenses
  const filteredExpenses = useMemo(() => {
    return FilterService.applyFilters(expenses, filters);
  }, [expenses, filters]);

  const activeFilterCount = FilterService.getActiveFilterCount(filters);

  const renderExpenseItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => router.push({ pathname: '/expense-detail', params: { id: item.id } })}
      activeOpacity={0.7}
    >
      <Card style={styles.expenseCard}>
        <View style={styles.expenseHeader}>
          <View style={styles.expenseLeft}>
            <Text style={[Typography.callout, { color: colors.text, fontWeight: '600' }]}>
              {item.note}
            </Text>
            <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
              {item.category} • {item.paymentMethod}
            </Text>
            <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
              {dayjs(item.date).format('MMM D, YYYY • h:mm A')}
            </Text>
          </View>
          <Text style={[Typography.title3, { color: colors.error }]}>
            -₹{item.amount.toFixed(2)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search and Filter Bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.card, borderBottomColor: colors.cardBorder }]}>
        <View style={[styles.searchInput, { backgroundColor: colors.backgroundSecondary }]}>
          <IconSymbol name="magnifying.glass" size={20} color={colors.textSecondary} />
          <RNTextInput
            style={[styles.input, { color: colors.text }, Typography.body]}
            placeholder="Search expenses..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <IconSymbol name="xmark" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: activeFilterCount > 0 ? colors.tint : colors.backgroundSecondary,
              borderColor: activeFilterCount > 0 ? colors.tint : colors.cardBorder,
            },
          ]}
          onPress={() => setShowFilters(true)}
        >
          <IconSymbol
            name="line.3.horizontal.decrease.circle"
            size={20}
            color={activeFilterCount > 0 ? '#ffffff' : colors.text}
          />
          {activeFilterCount > 0 && (
            <View style={[styles.badge, { backgroundColor: '#ffffff' }]}>
              <Text style={[Typography.caption2, { color: colors.tint, fontWeight: '700' }]}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Filter Chips */}
      {hasActiveFilters() && <FilterChips />}

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[Typography.headline, { color: colors.text, textAlign: 'center' }]}>
            {expenses.length === 0 ? 'No Expenses' : 'No Results Found'}
          </Text>
          <Text style={[Typography.subheadline, { color: colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm }]}>
            {expenses.length === 0
              ? 'Tap the + button to add your first expense'
              : 'Try adjusting your filters or search query'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredExpenses}
          renderItem={renderExpenseItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshing={loading}
          onRefresh={fetchExpenses}
        />
      )}

      <FAB onPress={() => router.push('/add-expense')} />

      <FilterBottomSheet visible={showFilters} onClose={() => setShowFilters(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderBottomWidth: 1,
  },
  searchInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    padding: 0,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  listContainer: {
    padding: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  expenseCard: {
    marginBottom: Spacing.md,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  expenseLeft: {
    flex: 1,
    gap: Spacing.xs,
    marginRight: Spacing.md,
  },
});
