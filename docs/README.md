# Expense Tracker - Complete Documentation

## Table of Contents

1. [**Architecture Overview**](./01-ARCHITECTURE-OVERVIEW.md) - Project structure, technology stack, and design patterns
2. [**Database Layer**](./02-DATABASE-LAYER.md) - SQLite implementation, schema, and repository pattern
3. [**State Management**](./03-STATE-MANAGEMENT.md) - Zustand stores and state flow
4. [**Dashboard Feature**](./04-FEATURES-DASHBOARD.md) - Home screen with summaries and analytics
5. [**Filters & Search**](./05-FEATURES-FILTERS-SEARCH.md) - Expense list with advanced filtering
6. [**Analytics & Charts**](./06-FEATURES-ANALYTICS.md) - Visual insights with interactive charts
7. [**Add & Edit**](./07-FEATURES-ADD-EDIT.md) - Form handling and validation
8. [**UI Components**](./08-UI-COMPONENTS.md) - Reusable component library

---

## Quick Start Guide

### Project Setup

```bash
# Install dependencies
npm install

# Start Expo development server
npx expo start

# Run on Android
npx expo run:android

# Run on iOS (Mac only)
npx expo run:ios
```

### Technology Stack

- **React Native 0.81.5** + **Expo SDK 54**
- **TypeScript 5.9** for type safety
- **Expo Router 6.0** for file-based navigation
- **Zustand 5.0** for state management
- **SQLite** for local database
- **react-native-gifted-charts** for data visualization

---

## Core Features

### 1. Dashboard (Home Screen)
**File:** `app/(tabs)/index.tsx`

- **Summary Cards**: Today, This Week, This Month, This Year
- **Trend Card**: Week-over-week comparison
- **Top Categories**: Visual breakdown of spending
- **Recent Activity**: Last 5 expenses
- **Pull-to-refresh** for data reload
- **Sample Data Seed** for testing

**Key Code References:**
- Summary calculation: Lines 30-39 (useMemo for performance)
- Analytics service: `lib/services/analytics-service.ts`
- Empty state handling: Lines 59-72

### 2. Expenses List with Filters
**File:** `app/(tabs)/expenses.tsx`

- **Real-time Search**: Searches note and category
- **Advanced Filters**:
  - Time period (Today, Week, Month, Year, Custom range)
  - Multiple categories
  - Multiple payment methods
- **Filter Chips**: Visual filter indicators with remove buttons
- **FlatList**: Efficient virtualization for long lists

**Key Code References:**
- Filter application: Lines 28-37 (useMemo for performance)
- Filter service: `lib/services/filter-service.ts`
- Bottom sheet: `components/filters/filter-bottom-sheet.tsx`

### 3. Analytics & Charts
**File:** `app/(tabs)/analytics.tsx`

- **Period Selection**: Week, Month, Year views
- **Line Chart**: Expense trend over time
- **Pie Chart**: Category breakdown (donut style)
- **Bar Chart**: Last 4 weeks comparison
- **Insights**: AI-generated spending insights

**Key Code References:**
- Chart data preparation: Lines 33-120 (complex calculations)
- Line chart: Lines 199-220
- Pie chart: Lines 223-278
- Bar chart: Lines 281-314

### 4. Add/Edit Expense
**File:** `app/add-expense.tsx`

- **Dual Mode**: Single form for add and edit
- **Form Fields**:
  - Amount (decimal input)
  - Category (picker with 11 options)
  - Note (text input)
  - Date & Time (native pickers)
  - Payment Method (UPI, Cash, Card, Bank)
- **Validation**: All fields required with specific rules
- **Loading States**: Spinner during save

**Key Code References:**
- Validation logic: Lines 32-51
- Submit handler: Lines 53-76
- Dual mode detection: Lines 15-17

### 5. Expense Detail
**File:** `app/expense-detail.tsx`

- **Full Details**: All expense information
- **Edit Button**: Opens add-expense in edit mode
- **Delete Confirmation**: Alert before deletion
- **Source Badge**: Manual entry indicator

### 6. Settings & Data Management
**File:** `app/(tabs)/settings.tsx`

- **Export to CSV**: Save all expenses to device
- **Clear All Data**: Delete all expenses with confirmation
- **App Information**: Version and total expense count

**Key Code References:**
- Export service: `lib/services/export-service.ts`
- CSV generation: Creates formatted file with headers

---

## Architecture Highlights

### Repository Pattern
**File:** `lib/database/repository.ts`

All database operations abstracted into clean methods:
```typescript
ExpenseRepository.create(expense)    // Insert
ExpenseRepository.getAll()           // Select all
ExpenseRepository.getById(id)        // Select one
ExpenseRepository.update(id, data)   // Update
ExpenseRepository.delete(id)         // Delete
ExpenseRepository.clearAll()         // Truncate
```

**Benefits:**
- Single source of truth for data operations
- Easy to test and mock
- Type-safe with TypeScript interfaces

### Service Layer Pattern
**Files:** `lib/services/`

Business logic separated from UI:
- **AnalyticsService**: Period calculations, trends, summaries
- **FilterService**: Multi-criteria filtering logic
- **ExportService**: CSV generation and file handling
- **InsightsService**: AI-generated spending insights

**Benefits:**
- Reusable across components
- Pure functions (easy to test)
- No React dependencies

### Zustand State Management
**Files:** `lib/store/`

Three stores for different concerns:
- **ExpenseStore**: CRUD operations and expense array
- **FilterStore**: Search query and filter criteria
- **SettingsStore**: User preferences (persisted to AsyncStorage)

**Pattern:**
```typescript
// In component
const { expenses, loading, addExpense } = useExpenseStore();

// Call action
await addExpense(expenseData);
```

### Database Schema
**File:** `lib/database/schema.ts`

```sql
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  note TEXT NOT NULL,
  date TEXT NOT NULL,
  paymentMethod TEXT NOT NULL,
  source TEXT DEFAULT 'manual',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- Indexes for fast queries
CREATE INDEX idx_date ON expenses(date);
CREATE INDEX idx_category ON expenses(category);
CREATE INDEX idx_paymentMethod ON expenses(paymentMethod);
```

---

## Performance Optimizations

### 1. useMemo for Expensive Calculations

**Dashboard Summary** (`app/(tabs)/index.tsx`, lines 30-39):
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

Only recalculates when expenses array changes.

### 2. FlatList Virtualization

**Expenses List** (`app/(tabs)/expenses.tsx`, line 113):
```typescript
<FlatList
  data={filteredExpenses}
  renderItem={renderExpenseItem}
  keyExtractor={(item) => item.id.toString()}
/>
```

Only renders visible items, recycles components.

### 3. Database Indexes

**Schema** (`lib/database/schema.ts`, lines 45-49):
```sql
CREATE INDEX idx_date ON expenses(date);
CREATE INDEX idx_category ON expenses(category);
CREATE INDEX idx_paymentMethod ON expenses(paymentMethod);
```

Fast filtering by common query patterns.

### 4. Conditional Rendering

**Analytics** (`app/(tabs)/analytics.tsx`):
```typescript
{chartData.line.length > 0 && <LineChart ... />}
{chartData.pie.length > 0 && <PieChart ... />}
```

Doesn't mount charts if no data.

---

## Key Technical Decisions

### Why Expo?
- **Faster development**: Pre-configured build tools
- **Better DX**: Hot reload, easy testing
- **EAS Build**: Cloud building for iOS without Mac
- **Over-the-air updates**: Update without app store review
- **Active ecosystem**: Regular updates and good docs

### Why SQLite?
- **Structured queries**: Complex filtering and sorting
- **Performance**: Better than AsyncStorage for large datasets
- **Relationships**: Can add related tables later
- **Standard SQL**: Familiar query language
- **Offline-first**: Works without internet

### Why Zustand over Redux?
- **Less boilerplate**: No actions, reducers, or providers
- **Better TypeScript**: First-class TS support
- **Smaller bundle**: ~1KB vs 8KB+ for Redux
- **Simpler mental model**: Just stores with actions
- **Better performance**: Only re-renders components using changed state

### Why File-Based Routing?
**Expo Router** provides:
- Automatic route generation from file structure
- Type-safe navigation with autocomplete
- Built-in deep linking
- Less configuration than React Navigation

---

## Code Quality Practices

### TypeScript Everywhere

**Interfaces for data:**
```typescript
export interface Expense {
  id: number;
  amount: number;
  category: string;
  note: string;
  date: string;
  paymentMethod: 'UPI' | 'Cash' | 'Card' | 'Bank';
  source: 'manual';
  createdAt: string;
  updatedAt: string;
}
```

**Type-safe constants:**
```typescript
export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  // ...
] as const;

export type Category = typeof CATEGORIES[number];
```

### Error Handling Pattern

**Store Level:**
```typescript
try {
  const result = await operation();
  set({ data: result, loading: false });
} catch (error) {
  set({ error: (error as Error).message, loading: false });
  throw error; // Re-throw for UI
}
```

**Component Level:**
```typescript
try {
  await storeAction();
  Alert.alert('Success', 'Operation completed');
} catch (error) {
  Alert.alert('Error', 'Operation failed');
}
```

### Validation Pattern

**Centralized validation:**
```typescript
const validate = () => {
  const errors: Record<string, string> = {};
  
  if (!amount || Number(amount) <= 0) {
    errors.amount = 'Please enter a valid amount';
  }
  
  if (!category) {
    errors.category = 'Please select a category';
  }
  
  setErrors(errors);
  return Object.keys(errors).length === 0;
};
```

**Usage:**
```typescript
const handleSubmit = async () => {
  if (!validate()) return; // Stop if invalid
  
  // Continue with submission
};
```

---

## Testing Approach

### Manual Testing Checklist

**Dashboard:**
- [ ] Empty state shows correctly
- [ ] Sample data seeds 5 expenses
- [ ] Summary cards calculate correctly
- [ ] Pull-to-refresh works
- [ ] Navigation to all screens works

**Expenses List:**
- [ ] Search filters in real-time
- [ ] Category filters work (single & multiple)
- [ ] Payment method filters work
- [ ] Date range filters work
- [ ] Filter chips removable
- [ ] Clear all filters works
- [ ] Empty states show correctly

**Analytics:**
- [ ] Period selector changes data
- [ ] Line chart shows correct trend
- [ ] Pie chart adds up to 100%
- [ ] Bar chart shows 4 weeks
- [ ] Insights generate correctly

**Add/Edit:**
- [ ] Form validation works
- [ ] All fields required
- [ ] Amount validation (number, > 0)
- [ ] Date picker platform-specific
- [ ] Edit mode pre-fills form
- [ ] Save creates/updates correctly

---

## Building for Production

### Android APK

```bash
# Generate APK
npx eas build --platform android --profile production

# Local build (requires Android Studio)
npx expo run:android --variant release
```

**Build Configuration:** `eas.json`

### iOS IPA

```bash
# Requires Apple Developer account
npx eas build --platform ios --profile production
```

---

## Project Statistics

**Code Organization:**
- ~2,500 lines of TypeScript/TSX
- 30+ components
- 5 service classes
- 3 Zustand stores
- 11 expense categories
- 4 payment methods

**Features:**
- 5 main screens
- 3 chart types
- 4 filter types
- Full CRUD operations
- Export functionality
- Dark mode support

---

## Interview Preparation Tips

### Be Ready to Explain:

1. **Architecture decisions** - Why you chose Zustand over Redux, Expo over bare React Native
2. **Data flow** - How state moves from database → store → component
3. **Performance** - useMemo usage, FlatList virtualization, database indexes
4. **Error handling** - Try/catch patterns, user feedback
5. **Validation** - Form validation strategy
6. **TypeScript benefits** - Type safety examples from your code

### Demo Flow:

1. Start with empty state
2. Add sample data
3. Show dashboard summaries
4. Navigate to expenses list
5. Demonstrate search and filters
6. Show analytics with charts
7. Add a new expense
8. Edit existing expense
9. Export to CSV
10. Show dark mode

### Code Walkthrough:

Point to specific files and line numbers when explaining features:
- "The dashboard summary calculation is in `app/(tabs)/index.tsx` at line 30"
- "Database operations use the repository pattern in `lib/database/repository.ts`"
- "Form validation logic is centralized in `app/add-expense.tsx` lines 32-51"

---

## Future Enhancements

**Potential additions to discuss:**
1. Cloud sync with Firebase/Supabase
2. Budget tracking and alerts
3. Receipt photo capture
4. Recurring expenses
5. Multiple currencies
6. Account/wallet management
7. Expense sharing/splitting
8. Tax categorization
9. Reports generation (PDF)
10. Biometric authentication

---

## Resources

**Official Documentation:**
- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Expo Router Docs](https://expo.github.io/router/docs/)

**Project Files:**
- `package.json` - All dependencies
- `app.json` - Expo configuration
- `eas.json` - Build configuration
- `tsconfig.json` - TypeScript configuration

---

## Contact & Support

For questions about this implementation, refer to:
1. Inline code comments
2. This documentation
3. TypeScript type definitions
4. Service class JSDoc comments
