import dayjs from 'dayjs';
import { getDatabase } from './db';
import { Expense, NewExpense } from './schema';

export class ExpenseRepository {
  // Create a new expense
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

  // Get all expenses
  static async getAll(): Promise<Expense[]> {
    const db = getDatabase();
    const result = await db.getAllAsync<Expense>(
      'SELECT * FROM expenses ORDER BY date DESC, createdAt DESC'
    );
    return result;
  }

  // Get expense by ID
  static async getById(id: number): Promise<Expense | null> {
    const db = getDatabase();
    const result = await db.getFirstAsync<Expense>(
      'SELECT * FROM expenses WHERE id = ?',
      id
    );
    return result || null;
  }

  // Update expense
  static async update(id: number, updates: Partial<NewExpense>): Promise<Expense | null> {
    const db = getDatabase();
    const now = dayjs().toISOString();

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.amount !== undefined) {
      fields.push('amount = ?');
      values.push(updates.amount);
    }
    if (updates.category !== undefined) {
      fields.push('category = ?');
      values.push(updates.category);
    }
    if (updates.note !== undefined) {
      fields.push('note = ?');
      values.push(updates.note);
    }
    if (updates.date !== undefined) {
      fields.push('date = ?');
      values.push(updates.date);
    }
    if (updates.paymentMethod !== undefined) {
      fields.push('paymentMethod = ?');
      values.push(updates.paymentMethod);
    }
    if (updates.source !== undefined) {
      fields.push('source = ?');
      values.push(updates.source);
    }

    fields.push('updatedAt = ?');
    values.push(now);
    values.push(id);

    await db.runAsync(
      `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`,
      ...values
    );

    return this.getById(id);
  }

  // Delete expense
  static async delete(id: number): Promise<void> {
    const db = getDatabase();
    await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
  }

  // Get expenses by date range
  static async getByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
    const db = getDatabase();
    const result = await db.getAllAsync<Expense>(
      'SELECT * FROM expenses WHERE date >= ? AND date <= ? ORDER BY date DESC, createdAt DESC',
      startDate,
      endDate
    );
    return result;
  }

  // Get expenses by category
  static async getByCategory(category: string): Promise<Expense[]> {
    const db = getDatabase();
    const result = await db.getAllAsync<Expense>(
      'SELECT * FROM expenses WHERE category = ? ORDER BY date DESC, createdAt DESC',
      category
    );
    return result;
  }

  // Clear all expenses
  static async clearAll(): Promise<void> {
    const db = getDatabase();
    await db.runAsync('DELETE FROM expenses');
  }

  // Seed sample data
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
      {
        amount: 150,
        category: 'Transportation',
        note: 'Auto fare',
        date: dayjs().subtract(3, 'days').toISOString(),
        paymentMethod: 'Cash',
        source: 'manual',
      },
      {
        amount: 1200,
        category: 'Entertainment',
        note: 'Movie tickets',
        date: dayjs().subtract(5, 'days').toISOString(),
        paymentMethod: 'UPI',
        source: 'manual',
      },
      {
        amount: 3500,
        category: 'Bills & Utilities',
        note: 'Electricity bill',
        date: dayjs().subtract(7, 'days').toISOString(),
        paymentMethod: 'Bank',
        source: 'manual',
      },
    ];

    for (const expense of sampleExpenses) {
      await this.create(expense);
    }

    console.log('Sample data seeded successfully');
  }
}
