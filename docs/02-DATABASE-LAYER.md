# Database Layer Implementation

## Overview

The app uses **expo-sqlite** (v56.0.5) for local data persistence. All database operations are abstracted through a repository pattern for clean separation of concerns.

---

## Database Initialization

**File:** `lib/database/db.ts`

### Connection Management (lines 7-26)

```typescript
export const initDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }

  try {
    db = await SQLite.openDatabaseAsync('expenses.db');
    
    // Create tables
    await db.execAsync(CREATE_EXPENSES_TABLE);
    await db.execAsync(CREATE_INDEXES);
    
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
};
```

**Key Points:**
- Singleton pattern ensures only one connection
- Database file: `expenses.db`
- Auto-creates tables if they don't exist
- Uses `execAsync` for DDL statements

### Database Access (lines 28-33)

```typescript
export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};
```

---

## Schema Definition

**File:** `lib/database/schema.ts`

### TypeScript Interface (lines 2-10)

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

### Table Creation SQL (lines 30-43)

```sql
CREATE TABLE IF NOT EXISTS expenses (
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
```

**Design Decisions:**
- `amount` as REAL for decimal precision
- `date` as TEXT (ISO 8601 format) for consistency
- `source` defaults to 'manual' (previously supported 'sms-auto')
- Timestamps in ISO format for easy parsing

### Database Indexes (lines 45-49)

```sql
CREATE INDEX IF NOT EXISTS idx_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_paymentMethod ON expenses(paymentMethod);
```

**Purpose:** Faster queries when filtering by date, category, or payment method

### Constants (lines 12-27)

```typescript
export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Personal Care',
  'Others',
] as const;

export type Category = typeof CATEGORIES[number];

export const PAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Bank'] as const;
export type PaymentMethod = typeof PAYMENT_METHODS[number];
```

---

## Repository Pattern

**File:** `lib/database/repository.ts`

### Create Operation (lines 8-28)

```typescript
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

**Key Features:**
- Uses parameterized queries (prevents SQL injection)
- Auto-generates timestamps
- Returns complete expense object with ID

### Read Operations

#### Get All (lines 31-37)

```typescript
static async getAll(): Promise<Expense[]> {
  const db = getDatabase();
  const result = await db.getAllAsync<Expense>(
    'SELECT * FROM expenses ORDER BY date DESC, createdAt DESC'
  );
  return result;
}
```

**Ordering:** Most recent expenses first (by date, then by creation time)

#### Get By ID (lines 40-47)

```typescript
static async getById(id: number): Promise<Expense | null> {
  const db = getDatabase();
  const result = await db.getFirstAsync<Expense>(
    'SELECT * FROM expenses WHERE id = ?',
    id
  );
  return result || null;
}
```

#### Get By Date Range (lines 103-111)

```typescript
static async getByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
  const db = getDatabase();
  const result = await db.getAllAsync<Expense>(
    'SELECT * FROM expenses WHERE date >= ? AND date <= ? ORDER BY date DESC, createdAt DESC',
    startDate,
    endDate
  );
  return result;
}
```

#### Get By Category (lines 114-121)

```typescript
static async getByCategory(category: string): Promise<Expense[]> {
  const db = getDatabase();
  const result = await db.getAllAsync<Expense>(
    'SELECT * FROM expenses WHERE category = ? ORDER BY date DESC, createdAt DESC',
    category
  );
  return result;
}
```

### Update Operation (lines 50-87)

```typescript
static async update(id: number, updates: Partial<NewExpense>): Promise<Expense | null> {
  const db = getDatabase();
  const now = dayjs().toISOString();

  const fields: string[] = [];
  const values: any[] = [];

  // Dynamic field updates
  if (updates.amount !== undefined) {
    fields.push('amount = ?');
    values.push(updates.amount);
  }
  if (updates.category !== undefined) {
    fields.push('category = ?');
    values.push(updates.category);
  }
  // ... more fields

  fields.push('updatedAt = ?');
  values.push(now);
  values.push(id);

  await db.runAsync(
    `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`,
    ...values
  );

  return this.getById(id);
}
```

**Smart Design:**
- Only updates fields that are provided
- Always updates `updatedAt` timestamp
- Returns updated expense object

### Delete Operations

#### Delete Single (lines 90-93)

```typescript
static async delete(id: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
}
```

#### Clear All (lines 124-127)

```typescript
static async clearAll(): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM expenses');
}
```

### Seed Sample Data (lines 130-175)

```typescript
static async seedSampleData(): Promise<void> {
  const sampleExpenses: NewExpense[] = [
    {
      amount: 450,
      category: 'Food & Dining',
      note: 'Lunch at Cafe',
      date: dayjs().subtract(1, 'day').toISOString(),
      paymentMethod: 'UPI',
      source: 'manual',
    },
    {
      amount: 2500,
      category: 'Groceries',
      note: 'Weekly grocery shopping',
      date: dayjs().subtract(2, 'days').toISOString(),
      paymentMethod: 'Card',
      source: 'manual',
    },
    // ... more samples
  ];

  for (const expense of sampleExpenses) {
    await this.create(expense);
  }

  console.log('Sample data seeded successfully');
}
```

**Purpose:** Helps users understand the app with demo data

---

## Database Lifecycle

### Initialization Flow

1. **App Start** → `app/_layout.tsx` calls `initDatabase()`
2. **Check Connection** → Returns existing if already initialized
3. **Open Database** → `SQLite.openDatabaseAsync('expenses.db')`
4. **Create Tables** → Execute DDL if tables don't exist
5. **Create Indexes** → Add performance indexes
6. **Ready** → Database available for queries

### Migration Strategy

**Current:** Simple IF NOT EXISTS approach
- Tables auto-create on first run
- No version tracking yet

**Future Improvements:**
- Add version table for tracking schema changes
- Migration scripts for adding columns
- Backup before migrations

---

## Error Handling

### Repository Level

All operations are async and throw errors that propagate up:

```typescript
try {
  const expense = await ExpenseRepository.create(data);
  // Success
} catch (error) {
  // Handle database error
  console.error('Failed to create expense:', error);
}
```

### Store Level

**File:** `lib/store/expense-store.ts` (lines 23-30)

```typescript
fetchExpenses: async () => {
  set({ loading: true, error: null });
  try {
    const expenses = await ExpenseRepository.getAll();
    set({ expenses, loading: false });
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
  }
}
```

---

## Performance Considerations

### Query Optimization

1. **Indexes on common filters**
   - Date range queries
   - Category filtering
   - Payment method filtering

2. **Efficient ordering**
   ```sql
   ORDER BY date DESC, createdAt DESC
   ```
   Uses both date and creation time for stable sorting

3. **Parameterized queries**
   - Prevents SQL injection
   - Better query plan caching

### Memory Management

- Uses `getAllAsync` for full result sets
- Uses `getFirstAsync` when only one result needed
- No lazy loading (assumes reasonable dataset size)

### Limitations

**Current dataset assumptions:**
- Up to ~10,000 expenses
- No pagination in list views
- All data loaded into memory

**Scalability improvements needed for 100k+ expenses:**
- Add pagination to queries
- Implement cursor-based loading
- Add aggregate views for summaries
