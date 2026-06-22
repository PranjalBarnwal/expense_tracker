# Expenses List with Filters & Search

## Overview

The expenses screen provides a comprehensive view of all expenses with powerful filtering, search, and sorting capabilities.

**File:** `app/(tabs)/expenses.tsx`

---

## Component Structure

### State Management (lines 17-26)

```typescript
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
```

**Key State:**
- Local state for filter bottom sheet visibility
- Global filter state from Zustand
- Expense data from expense store

---

## Search Bar

**Lines 64-90:**

```typescript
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
```

**Features:**

1. **Search Input**
   - Magnifying glass icon
   - Real-time search as you type
   - Clear button (X) when text is entered
   - Placeholder text for guidance

2. **Filter Button**
   - Changes color when filters are active
   - Shows badge with filter count
   - Opens bottom sheet on tap

3. **Layout**
   - Search bar and filter button in same row
   - Fixed at top of screen
   - Border bottom for visual separation

---

## Filter Application

### Memoized Filtering (lines 28-37)

```typescript
const filters = useFilterStore();

// Apply filters to expenses
const filteredExpenses = useMemo(() => {
  return FilterService.applyFilters(expenses, filters);
}, [expenses, filters]);

const activeFilterCount = FilterService.getActiveFilterCount(filters);
```

**Performance:** Only re-filters when expenses or filter state changes

### Filter Service Implementation

**File:** `lib/services/filter-service.ts` (lines 6-34)

```typescript
static applyFilters(expenses: Expense[], filters: FilterState): Expense[] {
  let filtered = [...expenses];

  // Apply time filter
  if (filters.startDate && filters.endDate) {
    const start = dayjs(filters.startDate);
    const end = dayjs(filters.endDate);
    filtered = filtered.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(start) && expDate.isBefore(end);
    });
  }

  // Apply category filter
  if (filters.categories.length > 0) {
    filtered = filtered.filter((exp) =>
      filters.categories.includes(exp.category as any)
    );
  }

  // Apply payment method filter
  if (filters.paymentMethods.length > 0) {
    filtered = filtered.filter((exp) =>
      filters.paymentMethods.includes(exp.paymentMethod as any)
    );
  }

  // Apply search query
  if (filters.searchQuery.trim()) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter((exp) =>
      exp.note.toLowerCase().includes(query) ||
      exp.category.toLowerCase().includes(query)
    );
  }

  return filtered;
}
```

**Filter Chain:**
1. Date range filter
2. Category filter (OR logic - match any selected)
3. Payment method filter (OR logic)
4. Text search (searches note and category)

---

## Filter Chips

**Lines 93-94:**

```typescript
{hasActiveFilters() && <FilterChips />}
```

**Component:** `components/filters/filter-chips.tsx`

Shows active filters as removable chips below search bar:
- Time period chips
- Category chips
- Payment method chips
- Each chip has X button to remove

---

## Filter Bottom Sheet

**Line 130:**

```typescript
<FilterBottomSheet visible={showFilters} onClose={() => setShowFilters(false)} />
```

**Component:** `components/filters/filter-bottom-sheet.tsx`

### Features

1. **Time Period Filter**
   - Radio buttons: All, Today, This Week, This Month, This Year, Custom
   - Custom shows date pickers for start/end dates

2. **Category Filter**
   - Checkboxes for all 11 categories
   - Multiple selection allowed
   - Shows count when categories selected

3. **Payment Method Filter**
   - Checkboxes for UPI, Cash, Card, Bank
   - Multiple selection allowed

4. **Actions**
   - Apply button to confirm filters
   - Clear All button to reset all filters
   - Close button (X) to dismiss without applying

---

## Expense List

**Lines 96-127:**

```typescript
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
```

**Empty States:**
- No expenses at all → "Add your first expense"
- Expenses exist but filtered out → "No results found"

**FlatList Benefits:**
- Efficient virtualization for long lists
- Pull-to-refresh built-in
- Automatic key extraction
- Smooth scrolling

---

## Expense Item Rendering

**Lines 39-62:**

```typescript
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
```

**Displays:**
1. **Note** - Bold, primary text
2. **Category & Payment** - Secondary text, separated by bullet
3. **Date & Time** - Smaller text, formatted for readability
4. **Amount** - Large, negative, red color

---

## Search Behavior

### Real-time Search

```typescript
<RNTextInput
  value={searchQuery}
  onChangeText={setSearchQuery}
/>
```

**Flow:**
1. User types in search box
2. `setSearchQuery` updates filter store
3. `filteredExpenses` useMemo recalculates
4. List re-renders with filtered results

### Search Implementation

**File:** `lib/services/filter-service.ts` (lines 26-32)

```typescript
// Apply search query
if (filters.searchQuery.trim()) {
  const query = filters.searchQuery.toLowerCase();
  filtered = filtered.filter((exp) =>
    exp.note.toLowerCase().includes(query) ||
    exp.category.toLowerCase().includes(query)
  );
}
```

**Searches:**
- Expense note (description)
- Category name
- Case-insensitive
- Partial match

---

## Filter Count Badge

**Lines 32-38:**

```typescript
{activeFilterCount > 0 && (
  <View style={[styles.badge, { backgroundColor: '#ffffff' }]}>
    <Text style={[Typography.caption2, { color: colors.tint, fontWeight: '700' }]}>
      {activeFilterCount}
    </Text>
  </View>
)}
```

**Count Calculation:** `lib/services/filter-service.ts` (lines 38-46)

```typescript
static getActiveFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.timeFilter !== 'all') count++;
  count += filters.categories.length;
  count += filters.paymentMethods.length;
  if (filters.searchQuery.trim()) count++;
  return count;
}
```

---

## Styling

**Lines 132-176:**

```typescript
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
```

---

## User Experience Flow

### Searching for Expenses

```
1. User taps search bar
2. Keyboard appears
3. User types "lunch"
4. Results filter in real-time
5. User sees only expenses with "lunch" in note or category
6. User taps X to clear search
7. All expenses reappear
```

### Applying Filters

```
1. User taps filter button
2. Bottom sheet slides up
3. User selects "This Month"
4. User checks "Food & Dining" and "Groceries"
5. User taps "Apply"
6. Sheet dismisses
7. List shows only food/grocery expenses from this month
8. Filter chips appear below search bar
9. Badge shows "3" (time + 2 categories)
```

### Removing Filters

**Option 1:** Tap X on filter chip
```
1. User taps X on "Food & Dining" chip
2. Chip disappears
3. List updates immediately
4. Badge count decreases to "2"
```

**Option 2:** Clear all in bottom sheet
```
1. User taps filter button
2. User taps "Clear All"
3. All filters reset
4. Badge disappears
5. All expenses shown
```

---

## Performance Optimizations

1. **useMemo for filtering** (line 30)
   - Prevents re-filtering on every render
   - Only recalculates when dependencies change

2. **FlatList virtualization** (line 113)
   - Only renders visible items
   - Recycles item components
   - Smooth scrolling even with 1000+ items

3. **keyExtractor optimization** (line 115)
   - Uses stable expense ID
   - Prevents unnecessary re-renders

4. **Render callback pattern** (line 39)
   - `renderExpenseItem` defined outside return
   - Prevents function recreation on every render

---

## Accessibility

- **Search bar** has placeholder for guidance
- **Filter button** has visual badge indicator
- **Empty states** explain why no results shown
- **Touch targets** meet minimum 44x44 size
- **Color contrast** for text readability

---

## Edge Cases Handled

1. **No expenses** → Empty state with helpful message
2. **Filters exclude all** → "No results" with suggestion
3. **Search returns nothing** → Clear guidance to adjust search
4. **Very long expense note** → Text doesn't overflow card
5. **Future dates** → Handled correctly in date comparisons

---

## Testing Scenarios

**Search Testing:**
1. Search with exact match
2. Search with partial match
3. Search with no results
4. Search with special characters
5. Clear search and verify all items return

**Filter Testing:**
1. Filter by single category
2. Filter by multiple categories
3. Filter by date range
4. Combine multiple filter types
5. Clear filters and verify reset
6. Apply same filter twice
7. Remove filter via chip
8. Remove filter via bottom sheet

**List Testing:**
1. Scroll through long list
2. Pull to refresh
3. Tap item to navigate
4. Verify empty states
5. Test with 0, 1, 10, 100+ expenses
