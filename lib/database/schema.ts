// Database schema definitions
export interface Expense {
  id: number;
  amount: number;
  category: string;
  note: string;
  date: string; // ISO string
  paymentMethod: 'UPI' | 'Cash' | 'Card' | 'Bank';
  source: 'manual' | 'sms-auto';
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export type NewExpense = Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>;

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

// Database initialization SQL
export const CREATE_EXPENSES_TABLE = `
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
`;

export const CREATE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_date ON expenses(date);
  CREATE INDEX IF NOT EXISTS idx_category ON expenses(category);
  CREATE INDEX IF NOT EXISTS idx_paymentMethod ON expenses(paymentMethod);
`;
