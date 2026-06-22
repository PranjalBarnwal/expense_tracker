# State Management with Zustand

## Why Zustand?

Zustand is a lightweight state management library chosen for:
- **Minimal boilerplate** - No providers, no HOCs
- **Great TypeScript support** - Fully typed stores
- **Small bundle size** - Only ~1KB
- **Simple API** - Easy to learn and use
- **No React Context** - Direct subscription to stores

---

## Store Architecture

The app has three Zustand stores:

1. **Expense Store** - Main data and CRUD operations
2. **Filter Store** - Search and filter state
3. **Settings Store** - User preferences

---

## Expense Store

**File:** `lib/store/expense-store.ts`

### Store Interface (lines 5-17)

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

### Store Creation (lines 19-25)

```typescript
export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,

  // Actions defined below...
}));
```

**Pattern:** Store created with `create()`, typed with interface

### Fetch Expenses (lines 23-30)

```typescript
fetchExpenses: async () => {
  set({ loading: true, error: null });
  try {
    const expenses = await ExpenseRepository.getAll();
    set({ expenses, loading: false });
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
  }
},
```

**Flow:**
1. Set loading state
2. Call repository
3. Update expenses array on success
4. Set error on failure

**Used in:**
- `app/(tabs)/index.tsx` (line 23) - Dashboard mount
- `app/(tabs)/expenses.tsx` (line 26) - Expenses list mount
- `app/(tabs)/analytics.tsx` (line 25) - Analytics mount

### Add Expense (lines 32-43)

```typescript
addExpense: async (expense: NewExpense) => {
  set({ loading: true, error: null });
  try {
    const newExpense = await ExpenseRepository.create(expense);
    set((state) => ({
      expenses: [newExpense, ...state.expenses],
      loading: false,
    }));
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
    throw error;
  }
},
```

**Key Points:**
- Adds new expense to **beginning** of array (most recent first)
- Uses functional update `set((state) => ...)` to access current state
- Re-throws error so UI can show alert

**Called from:** `app/add-expense.tsx` (line 84)

### Update Expense (lines 45-58)

```typescript
updateExpense: async (id: number, updates: Partial<NewExpense>) => {
  set({ loading: true, error: null });
  try {
    const updatedExpense = await ExpenseRepository.update(id, updates);
    if (updatedExpense) {
      set((state) => ({
        expenses: state.expenses.map((exp) =>
          exp.id === id ? updatedExpense : exp
        ),
        loading: false,
      }));
    }
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
    throw error;
  }
},
```

**Optimization:** Only updates the one changed expense, not entire array

### Delete Expense (lines 60-70)

```typescript
deleteExpense: async (id: number) => {
  set({ loading: true, error: null });
  try {
    await ExpenseRepository.delete(id);
    set((state) => ({
      expenses: state.expenses.filter((exp) => exp.id !== id),
      loading: false,
    }));
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
    throw error;
  }
},
```

**Used in:** `app/expense-detail.tsx` for delete confirmation

### Clear All Expenses (lines 72-81)

```typescript
clearAllExpenses: async () => {
  set({ loading: true, error: null });
  try {
    await ExpenseRepository.clearAll();
    set({ expenses: [], loading: false });
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
    throw error;
  }
},
```

**Used in:** `app/(tabs)/settings.tsx` (line 70) for data management

### Seed Sample Data (lines 83-90)

```typescript
seedSampleData: async () => {
  set({ loading: true, error: null });
  try {
    await ExpenseRepository.seedSampleData();
    await get().fetchExpenses();
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
    throw error;
  }
},
```

**Note:** Uses `get()` to call another action in the store

---

## Filter Store

**File:** `lib/store/filter-store.ts`

### Store Interface

```typescript
export interface FilterState {
  // Time filter
  timeFilter: 'all' | 'today' | 'week' | 'month' | 'year' | 'custom';
  startDate: string | null;
  endDate: string | null;
  
  // Category & Payment filters
  categories: Category[];
  paymentMethods: PaymentMethod[];
  
  // Search
  searchQuery: string;
  
  // Actions
  setTimeFilter: (filter: TimeFilter) => void;
  setCustomDateRange: (start: string, end: string) => void;
  toggleCategory: (category: Category) => void;
  togglePaymentMethod: (method: PaymentMethod) => void;
  setSearchQuery: (query: string) => void;
  clearAllFilters: () => void;
  hasActiveFilters: () => boolean;
}
```

### Toggle Pattern

```typescript
toggleCategory: (category: Category) => {
  set((state) => ({
    categories: state.categories.includes(category)
      ? state.categories.filter((c) => c !== category)
      : [...state.categories, category],
  }));
}
```

**Smart toggle:** Adds if not present, removes if present

### Filter Detection

```typescript
hasActiveFilters: () => {
  const state = get();
  return (
    state.timeFilter !== 'all' ||
    state.categories.length > 0 ||
    state.paymentMethods.length > 0 ||
    state.searchQuery.trim() !== ''
  );
}
```

**Used for:** Showing filter chips and badge count

---

## Settings Store

**File:** `lib/store/settings-store.ts`

### Store Interface (lines 7-15)

```typescript
interface SettingsState {
  currency: Currency;
  dateFormat: DateFormat;
  
  // Actions
  setCurrency: (currency: Currency) => Promise<void>;
  setDateFormat: (format: DateFormat) => Promise<void>;
  loadSettings: () => Promise<void>;
}
```

### Persistence with AsyncStorage

#### Save Settings (lines 71-79)

```typescript
async function saveSettings(state: SettingsState) {
  try {
    const settings = {
      currency: state.currency,
      dateFormat: state.dateFormat,
    };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}
```

#### Load Settings (lines 47-59)

```typescript
loadSettings: async () => {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const settings = JSON.parse(stored);
      
      set({
        currency: settings.currency || '₹',
        dateFormat: settings.dateFormat || 'DD/MM/YYYY',
      });
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
},
```

### Update Pattern

```typescript
setCurrency: async (currency: Currency) => {
  set({ currency });
  await saveSettings(get());
},
```

**Pattern:** Update state immediately, then persist

---

## Using Stores in Components

### Basic Usage

```typescript
// Import the hook
import { useExpenseStore } from '@/lib/store/expense-store';

// In component
function MyComponent() {
  // Select only what you need
  const { expenses, loading, fetchExpenses } = useExpenseStore();
  
  useEffect(() => {
    fetchExpenses();
  }, []);
  
  return <div>...</div>;
}
```

### Selective Subscription

```typescript
// Only re-render when expenses change
const expenses = useExpenseStore((state) => state.expenses);

// Only re-render when loading changes
const loading = useExpenseStore((state) => state.loading);
```

**Performance:** Component only re-renders when selected state changes

### Calling Actions

```typescript
const addExpense = useExpenseStore((state) => state.addExpense);

const handleSubmit = async () => {
  try {
    await addExpense(expenseData);
    Alert.alert('Success', 'Expense added');
    router.back();
  } catch (error) {
    Alert.alert('Error', 'Failed to add expense');
  }
};
```

---

## Computed Values with useMemo

While Zustand stores contain raw data, computed values are calculated in components using `useMemo`:

**File:** `app/(tabs)/index.tsx` (lines 30-39)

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

**Why not in store?**
- Different screens need different computations
- More flexible for one-off calculations
- Easier to test service functions

---

## State Flow Diagram

```
User Action (Add Expense)
    ↓
Component calls action
    ↓
Store sets loading=true
    ↓
Repository.create()
    ↓
SQLite INSERT
    ↓
Store updates expenses array
    ↓
Component re-renders
```

---

## Error Handling Pattern

### Store Level
```typescript
try {
  const result = await SomeOperation();
  set({ data: result, loading: false });
} catch (error) {
  set({ error: (error as Error).message, loading: false });
  throw error; // Re-throw for UI handling
}
```

### Component Level
```typescript
try {
  await storeAction();
  Alert.alert('Success', 'Operation completed');
} catch (error) {
  Alert.alert('Error', 'Operation failed');
}
```

---

## DevTools Integration

Zustand supports Redux DevTools for debugging:

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useExpenseStore = create(
  devtools(
    (set, get) => ({
      // Store definition
    }),
    { name: 'ExpenseStore' }
  )
);
```

**Note:** Not currently enabled, but easy to add for debugging

---

## Testing Stores

Zustand stores are easy to test since they're just functions:

```typescript
import { useExpenseStore } from './expense-store';

describe('ExpenseStore', () => {
  it('adds expense to store', async () => {
    const store = useExpenseStore.getState();
    
    await store.addExpense({
      amount: 100,
      category: 'Food',
      // ...
    });
    
    expect(store.expenses).toHaveLength(1);
    expect(store.expenses[0].amount).toBe(100);
  });
});
```

---

## Best Practices Followed

1. **Typed stores** - All stores have TypeScript interfaces
2. **Error handling** - Every async action has try/catch
3. **Loading states** - UI shows loading spinners during operations
4. **Optimistic updates** - Could add (currently server-first)
5. **Selective subscriptions** - Components only subscribe to needed data
6. **Action separation** - Clear action methods vs state
7. **Re-throw errors** - Stores handle logging, UI handles user feedback
