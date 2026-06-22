import { Card } from '@/components/ui/card';
import { FAB } from '@/components/ui/fab';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AnalyticsService } from '@/lib/services/analytics-service';
import { InsightsService } from '@/lib/services/insights-service';
import { useExpenseStore } from '@/lib/store/expense-store';
import dayjs from 'dayjs';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';

type Period = 'week' | 'month' | 'year';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, fetchExpenses } = useExpenseStore();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');
  const [selectedBar, setSelectedBar] = useState<{ label: string; value: number } | null>(null);

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Calculate summaries
  const summaries = useMemo(() => {
    const week = AnalyticsService.getThisWeek(expenses);
    const month = AnalyticsService.getThisMonth(expenses);
    const year = AnalyticsService.getThisYear(expenses);
    const topCategories = AnalyticsService.getTopCategories(expenses, 5);
    const insights = InsightsService.generateInsights(expenses);

    return { week, month, year, topCategories, insights };
  }, [expenses]);

  // Prepare chart data based on selected period
  const chartData = useMemo(() => {
    if (expenses.length === 0) return { line: [], pie: [], bar: [] };

    const categoryColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
    
    // Line Chart Data - Expense Trend
    const lineData = [];
    let start: dayjs.Dayjs;
    let days: number;

    if (selectedPeriod === 'week') {
      start = dayjs().startOf('isoWeek');
      days = 7;
      for (let i = 0; i < days; i++) {
        const day = start.add(i, 'day');
        const dayExpenses = expenses.filter(exp => dayjs(exp.date).isSame(day, 'day'));
        const total = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        lineData.push({
          value: total,
          label: day.format('ddd'),
          dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
        });
      }
    } else if (selectedPeriod === 'month') {
      start = dayjs().startOf('month');
      const weeksInMonth = Math.ceil(dayjs().daysInMonth() / 7);
      for (let i = 0; i < weeksInMonth; i++) {
        const weekStart = start.add(i * 7, 'day');
        const weekEnd = weekStart.add(6, 'day');
        const weekExpenses = expenses.filter(exp => {
          const expDate = dayjs(exp.date);
          return expDate.isAfter(weekStart) && expDate.isBefore(weekEnd);
        });
        const total = weekExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        lineData.push({
          value: total,
          label: `W${i + 1}`,
          dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
        });
      }
    } else {
      // Year - monthly data
      for (let i = 0; i < 12; i++) {
        const month = dayjs().month(i);
        const monthExpenses = expenses.filter(exp => dayjs(exp.date).month() === i);
        const total = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        lineData.push({
          value: total,
          label: month.format('MMM'),
          dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
        });
      }
    }

    // Pie Chart Data - Category Breakdown
    const pieData = summaries.topCategories.map((cat, index) => ({
      value: cat.amount,
      color: categoryColors[index % categoryColors.length],
    }));

    // Bar Chart Data - Weekly Comparison (last 4 weeks)
    const barData = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = dayjs().subtract(i, 'week').startOf('isoWeek');
      const weekEnd = weekStart.endOf('isoWeek');
      const weekExpenses = expenses.filter(exp => {
        const expDate = dayjs(exp.date);
        return expDate.isAfter(weekStart) && expDate.isBefore(weekEnd);
      });
      const total = weekExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      
      let label = '';
      if (i === 0) {
        label = 'This';
      } else if (i === 1) {
        label = 'Last';
      } else {
        label = `-${i}w`;
      }
      
      barData.push({
        value: total,
        label: label,
        frontColor: i === 0 ? colors.tint : colors.cardBorder,
      });
    }

    return { line: lineData, pie: pieData, bar: barData };
  }, [expenses, selectedPeriod, summaries, colors]);

  if (expenses.length === 0) {
    return (
      <View style={{ flex: 1 }}>
        <ScrollView
          style={[styles.container, { backgroundColor: colors.background }]}
          contentContainerStyle={styles.contentContainer}
        >
          <Card style={styles.emptyCard}>
            <Text style={[Typography.headline, { color: colors.text, textAlign: 'center' }]}>
              No Data Yet
            </Text>
            <Text style={[Typography.subheadline, { color: colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm }]}>
              Add some expenses to see analytics and insights
            </Text>
          </Card>
        </ScrollView>
        <FAB onPress={() => router.push('/add-expense')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['week', 'month', 'year'] as Period[]).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                {
                  backgroundColor: selectedPeriod === period ? colors.tint : colors.backgroundSecondary,
                  borderColor: selectedPeriod === period ? colors.tint : colors.cardBorder,
                },
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  Typography.subheadline,
                  { color: selectedPeriod === period ? '#ffffff' : colors.text },
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Report Cards */}
        <Card style={styles.reportCard}>
          <Text style={[Typography.headline, { color: colors.text }]}>
            {selectedPeriod === 'week' && 'Weekly Report'}
            {selectedPeriod === 'month' && 'Monthly Report'}
            {selectedPeriod === 'year' && 'Yearly Report'}
          </Text>
          
          <View style={styles.reportStats}>
            <View style={styles.statItem}>
              <Text style={[Typography.caption1, { color: colors.textSecondary }]}>Total Spent</Text>
              <Text style={[Typography.title2, { color: colors.text }]}>
                ₹{(selectedPeriod === 'week' ? summaries.week.total : 
                   selectedPeriod === 'month' ? summaries.month.total : 
                   summaries.year.total).toFixed(2)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[Typography.caption1, { color: colors.textSecondary }]}>Transactions</Text>
              <Text style={[Typography.title2, { color: colors.text }]}>
                {selectedPeriod === 'week' ? summaries.week.count : 
                 selectedPeriod === 'month' ? summaries.month.count : 
                 summaries.year.count}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[Typography.caption1, { color: colors.textSecondary }]}>Average</Text>
              <Text style={[Typography.title2, { color: colors.text }]}>
                ₹{(selectedPeriod === 'week' ? summaries.week.average : 
                   selectedPeriod === 'month' ? summaries.month.average : 
                   summaries.year.average).toFixed(2)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Line Chart */}
        {chartData.line.length > 0 && (
          <Card>
            <Text style={[Typography.headline, { color: colors.text, marginBottom: Spacing.md }]}>
              Expense Trend
            </Text>
            <LineChart
              data={chartData.line}
              width={screenWidth - Spacing.md * 4}
              height={200}
              color={colors.tint}
              thickness={3}
              dataPointsColor={colors.tint}
              textColor={colors.textSecondary}
              textFontSize={12}
              hideRules
              hideYAxisText
              yAxisColor={colors.cardBorder}
              xAxisColor={colors.cardBorder}
              curved
              areaChart
              startFillColor={colors.tint}
              endFillColor={colors.tint}
              startOpacity={0.3}
              endOpacity={0.01}
            />
          </Card>
        )}

        {/* Pie Chart */}
        {chartData.pie.length > 0 && (
          <Card>
            <Text style={[Typography.headline, { color: colors.text, marginBottom: Spacing.md }]}>
              Category Breakdown
            </Text>
            <View style={styles.pieContainer}>
              <PieChart
                data={chartData.pie}
                donut
                radius={100}
                innerRadius={70}
                innerCircleColor={colors.card}
                centerLabelComponent={() => {
                  const total = summaries.topCategories.reduce((sum, cat) => sum + cat.amount, 0);
                  return (
                    <View style={{ 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      width: 120,
                      height: 120,
                    }}>
                      <Text style={{ 
                        color: colors.textSecondary, 
                        fontSize: 11,
                        marginBottom: 2,
                      }}>
                        Total
                      </Text>
                      <Text style={{ 
                        color: colors.text, 
                        fontSize: 18, 
                        fontWeight: '700',
                      }}>
                        ₹{total.toFixed(0)}
                      </Text>
                    </View>
                  );
                }}
              />
              <View style={styles.pieLegend}>
                {summaries.topCategories.map((cat, index) => {
                  const categoryColor = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5];
                  return (
                    <View key={index} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: categoryColor }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[Typography.caption1, { color: colors.text }]}>{cat.category}</Text>
                        <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
                          {cat.percentage.toFixed(1)}%
                        </Text>
                      </View>
                      <Text style={[Typography.callout, { color: colors.text, fontWeight: '600' }]}>
                        ₹{cat.amount.toFixed(0)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </Card>
        )}

        {/* Bar Chart */}
        {chartData.bar.length > 0 && (
          <Card>
            <Text style={[Typography.headline, { color: colors.text, marginBottom: Spacing.md }]}>
              Weekly Comparison
            </Text>
            {selectedBar && (
              <View style={[styles.tooltipBar, { backgroundColor: colors.backgroundSecondary }]}>
                <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
                  {selectedBar.label.replace(/\\n/g, ' ')}
                </Text>
                <Text style={[Typography.title2, { color: colors.tint, fontWeight: '700' }]}>
                  ₹{selectedBar.value.toFixed(2)}
                </Text>
              </View>
            )}
            <BarChart
              data={chartData.bar}
              width={screenWidth - Spacing.md * 6}
              height={200}
              barWidth={40}
              spacing={24}
              roundedTop
              hideRules
              hideYAxisText
              yAxisColor={colors.cardBorder}
              xAxisColor={colors.cardBorder}
              xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 12 }}
              noOfSections={4}
              onPress={(item: any) => {
                setSelectedBar(item);
              }}
            />
          </Card>
        )}

        {/* Insights */}
        {summaries.insights.length > 0 && (
          <Card>
            <Text style={[Typography.headline, { color: colors.text, marginBottom: Spacing.md }]}>
              Insights
            </Text>
            {summaries.insights.map((insight, index) => (
              <View
                key={index}
                style={[
                  styles.insightItem,
                  index < summaries.insights.length - 1 && styles.insightBorder,
                  { borderBottomColor: colors.cardBorder },
                ]}
              >
                <Text style={[Typography.callout, { color: colors.text, fontWeight: '600' }]}>
                  {insight.title}
                </Text>
                <Text style={[Typography.subheadline, { color: colors.textSecondary, marginTop: Spacing.xs }]}>
                  {insight.description}
                </Text>
              </View>
            ))}
          </Card>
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
  emptyCard: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  reportCard: {
    marginBottom: Spacing.md,
  },
  reportStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  pieContainer: {
    alignItems: 'center',
  },
  pieLegend: {
    marginTop: Spacing.lg,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.sm,
  },
  insightItem: {
    paddingVertical: Spacing.md,
  },
  insightBorder: {
    borderBottomWidth: 1,
  },
  tooltipBar: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
});
