# Architecture Overview

## Project Structure

This expense tracker is built using **React Native with Expo Router** and follows a clean, modular architecture with clear separation of concerns.

```
expense_tracker/
├── app/                      # Expo Router pages (file-based routing)
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── index.tsx        # Dashboard/Home screen
│   │   ├── expenses.tsx     # Expenses list with filters
│   │   ├── analytics.tsx    # Charts and insights
│   │   └── settings.tsx     # Settings and data management
│   ├── add-expense.tsx      # Add/Edit expense modal
│   └── expense-detail.tsx   # Expense detail view
├── lib/                      # Core business logic
│   ├── database/            # SQLite database layer
│   ├── services/            # Business logic services
│   └── store/               # Zustand state management
├── components/               # Reusable UI components
│   ├── ui/                  # Base UI components
│   ├── dashboard/           # Dashboard-specific components
│   └── filters/             # Filter components
└── constants/                # Theme and configuration
```

---

## Technology Stack

### Core Technologies
- **React Native 0.81.5** - Cross-platform mobile framework
- **Expo SDK 54** - Simplified React Native development
- **TypeScript 5.9** - Type-safe JavaScript
- **Expo Router 6.0** - File-based navigation system

**Reference:** `package.json` (lines 16-46)

### State Management
- **Zustand 5.0.14** - Lightweight state management library
- **AsyncStorage** - Persistent local storage for settings

### Database
- **expo-sqlite 56.0.5** - Local SQLite database
- Native SQL queries with type-safe TypeScript interfaces

**Reference:** `lib/database/db.ts` (lines 1-33)

### UI & Styling
- **Custom theme system** - Dark mode support with consistent design tokens
- **react-native-gifted-charts 1.4.77** - Charts for analytics
- **expo-symbols** - SF Symbols icons for iOS-style icons

### Date & Time
- **dayjs 1.11.21** - Lightweight date manipulation library
- ISO week plugin for week calculations

**Reference:** `lib/services/analytics-service.ts` (lines 1-5)

---

## Architecture Patterns

### 1. Repository Pattern
All database operations go through repository classes, providing a clean abstraction over SQLite.

**File:** `lib/database/repository.ts`

```typescript
// Lines 8-28: Create operation with automatic timestamps
static async create(expense: NewExpense): Promise<Expense> {
  const db = getDatabase();
  const now = dayjs().toISOString();

  const result = await db.runAsync(
    `INSERT INTO expenses (amount, category, note, date, paymentMethod, source, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    expense.amount,
    expense.category,
    expense.note,
    expense.date,
    expense.paymentMethod,
    expense.source,
    now,
    now
  );

  return {
    id: result.lastInsertRowId,
    ...expense,
    createdAt: now,
    updatedAt: now,
  };
}
```

### 2. Service Layer Pattern
Business logic is separated into service classes for analytics, filtering, export, etc.

**Example:** Analytics calculations in `lib/services/analytics-service.ts`

```typescript
// Lines 27-36: Period-based expense aggregation
static getToday(expenses: Expense[]): PeriodSummary {
  const today = dayjs().startOf('day');
  const filtered = expenses.filter((exp) =>
    dayjs(exp.date).isSame(today, 'day')
  );
  return this.calculateSummary(filtered);
}
```

### 3. Store Pattern (Zustand)
Global state management with actions and computed values.

**File:** `lib/store/expense-store.ts` (lines 7-17)

```typescript
interface ExpenseState {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchExpenses: () => Promise<void>;
  addExpense: (expense: NewExpense) => Promise<void>;
  updateExpense: (id: number, updates: Partial<NewExpense>) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  clearAllExpenses: () => Promise<void>;
  seedSampleData: () => Promise<void>;
}
```

### 4. Component Composition
Reusable UI components with consistent props interface and theme support.

**Example:** Button component (`components/ui/button.tsx`, lines 10-18)

```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}
```

---

## Data Flow

### Write Flow (Adding an Expense)
1. **User Input** → `app/add-expense.tsx` form validation (lines 66-81)
2. **Store Action** → `useExpenseStore.addExpense()` (lines 32-43)
3. **Repository** → `ExpenseRepository.create()` (lines 8-28)
4. **SQLite Database** → Insert with prepared statement
5. **State Update** → New expense added to store array (line 37)
6. **UI Refresh** → Components re-render with new data

### Read Flow (Dashboard)
1. **Component Mount** → `useEffect` triggers fetch (line 23)
2. **Store Action** → `fetchExpenses()` (lines 23-29)
3. **Repository** → `getAll()` with ORDER BY (lines 31-37)
4. **Computed Values** → `useMemo` calculates summaries (lines 30-39)
5. **UI Render** → Display cards and charts

**Reference:** `app/(tabs)/index.tsx` (lines 21-40)

---

## Database Schema

**File:** `lib/database/schema.ts` (lines 2-10)

```typescript
export interface Expense {
  id: number;
  amount: number;
  category: string;
  note: string;
  date: string; // ISO string
  paymentMethod: 'UPI' | 'Cash' | 'Card' | 'Bank';
  source: 'manual';
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}
```

**SQL Table Definition:** (lines 30-43)
- Primary key auto-increment
- Indexed on `date`, `category`, and `paymentMethod` for fast queries
- NOT NULL constraints on required fields

---

## Key Design Decisions

### Why Zustand over Redux?
- **Simplicity**: Less boilerplate, easier to understand
- **Performance**: Only re-renders components that use changed state
- **TypeScript**: First-class TypeScript support
- **Size**: Much smaller bundle size (~1KB)

### Why SQLite over AsyncStorage?
- **Structured queries**: Complex filtering and sorting
- **Performance**: Better for large datasets
- **Relationships**: Can add related tables later
- **SQL standard**: Familiar query language

### Why Expo Router over React Navigation?
- **File-based routing**: Automatic route generation
- **Type safety**: Generated route types
- **Deep linking**: Built-in URL handling
- **Simpler**: Less configuration needed

### Why Service Classes over Hooks?
- **Reusability**: Can be called from anywhere
- **Testability**: Pure functions, easy to unit test
- **Separation**: Business logic separate from UI
- **No dependencies**: Don't need React context

---

## Performance Optimizations

1. **useMemo for expensive calculations** - Dashboard summaries cached until expenses change
   - `app/(tabs)/index.tsx` (lines 30-39)

2. **Indexed database queries** - Fast filtering by date, category, payment method
   - `lib/database/schema.ts` (lines 45-49)

3. **Lazy loading** - Charts only render when there's data
   - `app/(tabs)/analytics.tsx` (lines 140-280)

4. **Debounced search** - Search happens on text change without lag
   - Filter state updates immediately, filtering is memoized

5. **FlatList for long lists** - Efficient scrolling with virtualization
   - `app/(tabs)/expenses.tsx` (line 119)
