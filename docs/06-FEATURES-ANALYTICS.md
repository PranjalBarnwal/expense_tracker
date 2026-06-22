# Analytics & Charts Feature

## Overview

The analytics screen provides visual insights into spending patterns with interactive charts, period comparisons, and AI-generated insights.

**File:** `app/(tabs)/analytics.tsx`

---

## Chart Libraries

### react-native-gifted-charts (v1.4.77)

**Charts Used:**
1. **LineChart** - Expense trends over time
2. **PieChart** - Category breakdown
3. **BarChart** - Weekly comparison

**Why this library?**
- Pure React Native (no native code needed)
- Works on iOS, Android, and Web
- Customizable styling
- Good performance
- Active maintenance

---

## Period Selection

### Period Selector UI (lines 143-163)

```typescript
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
```

**Features:**
- Three buttons: Week, Month, Year
- Selected period highlighted in theme color
- Updates all charts when changed

### State Management (line 16)

```typescript
const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');
```

**Default:** Month view for most useful overview

---

## Report Summary Card

**Lines 166-196:**

```typescript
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
```

**Displays:**
1. **Total Spent** - Sum of all expenses in period
2. **Transactions** - Count of expenses
3. **Average** - Mean expense amount

---

## Line Chart - Expense Trend

### Chart Rendering (lines 199-220)

```typescript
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
```

**Styling:**
- Curved line for smooth appearance
- Area fill with gradient (30% to 1% opacity)
- Theme color for brand consistency
- Hidden Y-axis for cleaner look
- Data point labels show amounts

### Data Preparation - Week View (lines 44-57)

```typescript
if (selectedPeriod === 'week') {
  start = dayjs().startOf('isoWeek');
  days = 7;
  for (let i = 0; i < days; i++) {
    const day = start.add(i, 'day');
    const dayExpenses = expenses.filter(exp => dayjs(exp.date).isSame(day, 'day'));
    const total = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    lineData.push({
      value: total,
      label: day.format('ddd'), // Mon, Tue, Wed...
      dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
    });
  }
}
```

**Logic:**
- Shows 7 days (Mon-Sun, ISO week)
- Label: 3-letter day name
- Value: Sum of expenses for that day
- Data point text: Amount (only if > 0)

### Data Preparation - Month View (lines 58-73)

```typescript
else if (selectedPeriod === 'month') {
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
      label: `W${i + 1}`, // W1, W2, W3, W4
      dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
    });
  }
}
```

**Logic:**
- Divides month into weeks
- Label: W1, W2, W3, W4 (or W5)
- Shows weekly totals within the month

### Data Preparation - Year View (lines 74-85)

```typescript
else {
  // Year - monthly data
  for (let i = 0; i < 12; i++) {
    const month = dayjs().month(i);
    const monthExpenses = expenses.filter(exp => dayjs(exp.date).month() === i);
    const total = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    lineData.push({
      value: total,
      label: month.format('MMM'), // Jan, Feb, Mar...
      dataPointText: total > 0 ? `₹${total.toFixed(0)}` : '',
    });
  }
}
```

**Logic:**
- Shows all 12 months
- Label: 3-letter month name
- Shows monthly totals for entire year

---

## Pie Chart - Category Breakdown

### Chart Rendering (lines 223-278)

```typescript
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
```

**Features:**
- Donut chart (pie with center hole)
- Center label shows total amount
- Legend with color dots
- Category name, percentage, and amount
- Top 5 categories only

### Data Preparation (lines 88-91)

```typescript
// Pie Chart Data - Category Breakdown
const pieData = summaries.topCategories.map((cat, index) => ({
  value: cat.amount,
  color: categoryColors[index % categoryColors.length],
}));
```

### Color Palette (line 40)

```typescript
const categoryColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
```

**Colors:**
1. Green (#10b981)
2. Blue (#3b82f6)
3. Orange (#f59e0b)
4. Red (#ef4444)
5. Purple (#8b5cf6)

---

## Bar Chart - Weekly Comparison

### Chart Rendering (lines 281-314)

```typescript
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
```

**Features:**
- Compares last 4 weeks
- Rounded top corners on bars
- Current week highlighted in theme color
- Interactive: tap bar to see tooltip
- Tooltip shows week label and amount

### Data Preparation (lines 94-116)

```typescript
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
```

**Labels:**
- This = Current week
- Last = Previous week
- -2w = 2 weeks ago
- -3w = 3 weeks ago

**Color Logic:**
- Current week: Theme color (highlighted)
- Past weeks: Gray (secondary)

---

## Insights Section

### Rendering (lines 317-345)

```typescript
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
```

### Insights Generation

**File:** `lib/services/insights-service.ts`

**Sample Insights:**
1. "Highest spending category" - Identifies top category
2. "Spending trend" - Compares to previous period
3. "Most frequent expense" - Finds most common amount/category
4. "Unusual activity" - Detects spending spikes

---

## Empty State

**Lines 132-145:**

```typescript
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
```

**Early Return:** Doesn't render charts if no data exists

---

## Performance Optimizations

### Memoized Chart Data (lines 33-120)

```typescript
const chartData = useMemo(() => {
  if (expenses.length === 0) return { line: [], pie: [], bar: [] };
  
  // ... expensive calculations
  
  return { line: lineData, pie: pieData, bar: barData };
}, [expenses, selectedPeriod, summaries, colors]);
```

**Benefits:**
- Only recalculates when dependencies change
- Prevents chart re-renders on every component render
- Handles empty state efficiently

### Conditional Chart Rendering

```typescript
{chartData.line.length > 0 && <LineChart ... />}
{chartData.pie.length > 0 && <PieChart ... />}
{chartData.bar.length > 0 && <BarChart ... />}
```

**Benefits:**
- Doesn't mount chart components if no data
- Reduces component tree size
- Faster initial render

---

## Responsive Design

### Screen Width Calculation (line 13)

```typescript
const screenWidth = Dimensions.get('window').width;
```

### Dynamic Chart Width

```typescript
<LineChart
  width={screenWidth - Spacing.md * 4}  // Full width minus padding
  height={200}
  ...
/>
```

**Adapts to:**
- Different phone sizes
- Tablet screens
- Orientation changes

---

## User Interactions

### Period Selection
```
User taps "Year" button
  ↓
selectedPeriod state updates
  ↓
chartData useMemo recalculates
  ↓
Line chart shows 12 months
Report card shows year totals
```

### Bar Chart Interaction
```
User taps bar
  ↓
onPress handler fires
  ↓
selectedBar state updates
  ↓
Tooltip appears above chart
Shows week label and exact amount
```

---

## Data Flow

```
Expenses Store (raw data)
  ↓
AnalyticsService (aggregation)
  ↓
useMemo (chart formatting)
  ↓
Chart Components (visualization)
```

---

## Testing Scenarios

**Chart Data Accuracy:**
1. Verify week view shows 7 days
2. Verify month view shows correct weeks
3. Verify year view shows 12 months
4. Verify category totals match pie chart
5. Verify bar chart shows 4 weeks

**Interactions:**
1. Switch between periods
2. Tap bars to show tooltips
3. Scroll through all cards
4. Test with empty data
5. Test with single expense
6. Test with large dataset (1000+ expenses)

**Visual:**
1. Charts render correctly
2. Colors match theme
3. Labels don't overlap
4. Responsive on different screens
5. Dark mode works correctly
