# Dashboard Feature

## Overview

The dashboard provides an at-a-glance view of spending with summary cards, trends, top categories, and recent activity.

**File:** `app/(tabs)/index.tsx`

---

## Component Structure

### Imports (lines 1-15)

```typescript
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
```

### State Management (lines 17-23)

```typescript
export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, fetchExpenses, seedSampleData, loading } = useExpenseStore();

  useEffect(() => {
    fetchExpenses();
  }, []);
```

**Key Points:**
- Fetches expenses on mount
- Uses theme colors based on color scheme
- Access to router for navigation

---

## Summary Calculations

### Computed Values with useMemo (lines 30-39)

```typescript
const summaries = useMemo(() => {
  const today = AnalyticsService.getToday(expenses);
  const week = AnalyticsService.getThisWeek(expenses);
  const month = AnalyticsService.getThisMonth(expenses);
  const year = AnalyticsService.getThisYear(expenses);
  const weekTrend = AnalyticsService.getTrend(expenses, 'week');
  const topCategories = AnalyticsService.getTopCategories(expenses, 5);

  return { today, week, month, year, weekTrend, topCategories };
}, [expenses]);
```

**Performance:** Only recalculates when expenses array changes

**Analytics Methods:**

1. **getToday()** - Filters expenses from today's date
2. **getThisWeek()** - ISO week (Monday-Sunday)
3. **getThisMonth()** - Current calendar month
4. **getThisYear()** - Current year
5. **getTrend()** - Comparison vs previous period
6. **getTopCategories()** - Sorted by amount spent

---

## Empty State

**Lines 59-72:**

```typescript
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
```

**Features:**
- Centered message explaining empty state
- Button to seed sample data for testing
- Shows loading spinner during seed operation

### Seed Sample Data Handler (lines 25-27)

```typescript
const handleSeedData = async () => {
  await seedSampleData();
};
```

Calls store action that creates 5 sample expenses with realistic data.

---

## Summary Cards Grid

**Lines 74-91:**

```typescript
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
```

**Layout:** 2x2 grid of summary cards

**SummaryCard Component** (`components/dashboard/summary-card.tsx`):
- Shows period label (Today, This Week, etc.)
- Displays total amount in currency
- Shows transaction count
- Color-coded background

---

## Trend Card

**Lines 93-97:**

```typescript
{summaries.week.count > 0 && (
  <TrendCard title="Week" trend={summaries.weekTrend} />
)}
```

**Conditional Rendering:** Only shows if there are expenses this week

**TrendCard Component** (`components/dashboard/trend-card.tsx`):
- Shows current vs previous week spending
- Percentage increase/decrease
- Up/down arrow indicator
- Green (decrease) or Red (increase) color

**Trend Data Structure:**
```typescript
interface TrendData {
  current: number;      // This week's total
  previous: number;     // Last week's total
  percentage: number;   // Change percentage (absolute)
  isIncrease: boolean;  // Direction of change
}
```

---

## Top Categories

**Lines 99-103:**

```typescript
{summaries.topCategories.length > 0 && (
  <TopCategories categories={summaries.topCategories} />
)}
```

**TopCategories Component** (`components/dashboard/top-categories.tsx`):
- Shows top 5 spending categories
- Horizontal progress bars
- Category name, amount, and percentage
- Color-coded bars

**Data Structure:**
```typescript
interface CategorySummary {
  category: string;     // Category name
  amount: number;       // Total spent
  count: number;        // Number of transactions
  percentage: number;   // % of total spending
}
```

---

## Recent Activity

**Lines 105-142:**

```typescript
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
```

**Features:**
- Shows 5 most recent expenses
- "View All" link navigates to expenses tab
- Tappable expense items navigate to detail screen
- Shows note, category, date, and amount
- Negative amount in red color

---

## Pull-to-Refresh

**Lines 45-51:**

```typescript
<ScrollView
  style={[styles.container, { backgroundColor: colors.background }]}
  contentContainerStyle={styles.contentContainer}
  refreshControl={
    <RefreshControl refreshing={loading} onRefresh={fetchExpenses} tintColor={colors.tint} />
  }
>
```

**User Experience:**
- Pull down to reload expenses
- Shows native spinner during refresh
- Spinner color matches app theme

---

## Floating Action Button

**Line 147:**

```typescript
<FAB onPress={() => router.push('/add-expense')} />
```

**Features:**
- Fixed position at bottom-right
- Plus icon
- Navigates to add expense screen
- Consistent across all screens

---

## Styling

**Lines 149-188:**

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: 100, // Space for FAB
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
```

**Design System:**
- Uses consistent spacing tokens from theme
- Responsive to theme changes (light/dark)
- Flexbox layout for responsive design

---

## Navigation Flow

```
Dashboard
  ├─> Tap Summary Card → (stays on dashboard)
  ├─> Tap "View All" → Expenses Tab
  ├─> Tap Recent Expense → Expense Detail
  └─> Tap FAB → Add Expense Modal
```

---

## Performance Optimizations

1. **useMemo for calculations** (line 30)
   - Prevents recalculating summaries on every render
   - Only recalculates when expenses change

2. **Conditional rendering** (lines 93, 99)
   - Doesn't render charts if no data
   - Reduces component tree

3. **slice(0, 5)** (line 115)
   - Only renders 5 recent items
   - Doesn't load full list on dashboard

4. **Key prop on map** (line 116)
   - React can efficiently update list items

---

## Responsive Design

- **Flexbox layouts** adapt to screen sizes
- **Summary grid** wraps on narrow screens
- **ScrollView** allows vertical scrolling
- **Pull-to-refresh** native mobile pattern

---

## Accessibility

- **Touchable feedback** with activeOpacity
- **Semantic text styles** from Typography
- **Color contrast** meets WCAG standards
- **Loading states** prevent confusion

---

## Testing Considerations

**Manual Test Cases:**

1. Empty state displays correctly
2. Seed data creates 5 expenses
3. Summary cards show correct totals
4. Trend card shows correct percentage
5. Top categories sorted correctly
6. Recent activity shows 5 items
7. Pull-to-refresh reloads data
8. Navigation works to all screens
9. Dark/light mode switches correctly
10. Loading spinner shows during operations
