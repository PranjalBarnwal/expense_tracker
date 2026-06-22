import { SummaryCard } from '@/components/dashboard/summary-card';
import { TopCategories } from '@/components/dashboard/top-categories';
import { TrendCard } from '@/components/dashboard/trend-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FAB } from '@/components/ui/fab';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AnalyticsService } from '@/lib/services/analytics-service';
import { useExpenseStore } from '@/lib/store/expense-store';
import dayjs from 'dayjs';
import { useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, fetchExpenses, seedSampleData, loading } = useExpenseStore();

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleSeedData = async () => {
    await seedSampleData();
  };

  // Calculate summaries
  const summaries = useMemo(() => {
    const today = AnalyticsService.getToday(expenses);
    const week = AnalyticsService.getThisWeek(expenses);
    const month = AnalyticsService.getThisMonth(expenses);
    const year = AnalyticsService.getThisYear(expenses);
    const weekTrend = AnalyticsService.getTrend(expenses, 'week');
    const topCategories = AnalyticsService.getTopCategories(expenses, 5);

    return { today, week, month, year, weekTrend, topCategories };
  }, [expenses]);

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchExpenses} tintColor={colors.tint} />
        }
      >
        <View style={styles.header}>
          <View>

            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>
              {dayjs().format('MMMM D, YYYY')}
            </Text>
          </View>
        </View>

        {expenses.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[Typography.headline, { color: colors.text, textAlign: 'center' }]}>
              No Expenses Yet
            </Text>
            <Text style={[Typography.subheadline, { color: colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm }]}>
              Add sample data to get started or tap + to add an expense
            </Text>
            <Button
              title="Add Sample Data"
              onPress={handleSeedData}
              loading={loading}
              style={{ marginTop: Spacing.lg }}
            />
          </Card>
        ) : (
          <>
            {/* Summary Cards Grid */}
            <View style={styles.summaryGrid}>
              <SummaryCard
                title="Today"
                amount={summaries.today.total}
                count={summaries.today.count}
              />
              <SummaryCard
                title="This Week"
                amount={summaries.week.total}
                count={summaries.week.count}
              />
            </View>

            <View style={styles.summaryGrid}>
              <SummaryCard
                title="This Month"
                amount={summaries.month.total}
                count={summaries.month.count}
              />
              <SummaryCard
                title="This Year"
                amount={summaries.year.total}
                count={summaries.year.count}
              />
            </View>

            {/* Trend Card */}
            {summaries.week.count > 0 && (
              <TrendCard title="Week" trend={summaries.weekTrend} />
            )}

            {/* Top Categories */}
            {summaries.topCategories.length > 0 && (
              <TopCategories categories={summaries.topCategories} />
            )}

            {/* Recent Activity */}
            <View style={styles.recentSection}>
              <View style={styles.sectionHeader}>
                <Text style={[Typography.title3, { color: colors.text }]}>
                  Recent Activity
                </Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
                  <Text style={[Typography.subheadline, { color: colors.tint }]}>
                    View All
                  </Text>
                </TouchableOpacity>
              </View>
              {expenses.slice(0, 5).map((expense) => (
                <TouchableOpacity
                  key={expense.id}
                  onPress={() => router.push({ pathname: '/expense-detail', params: { id: expense.id } })}
                  activeOpacity={0.7}
                >
                  <Card style={styles.expenseCard}>
                    <View style={styles.expenseRow}>
                      <View style={styles.expenseLeft}>
                        <Text style={[Typography.callout, { color: colors.text }]}>
                          {expense.note}
                        </Text>
                        <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
                          {expense.category} • {dayjs(expense.date).format('MMM D')}
                        </Text>
                      </View>
                      <Text style={[Typography.headline, { color: colors.error }]}>
                        -₹{expense.amount.toFixed(2)}
                      </Text>
                    </View>
                  </Card>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      
      <FAB onPress={() => router.push('/add-expense')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: 100,
  },
  header: {
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  recentSection: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseCard: {
    marginTop: Spacing.sm,
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseLeft: {
    flex: 1,
    gap: Spacing.xs,
  },
});
