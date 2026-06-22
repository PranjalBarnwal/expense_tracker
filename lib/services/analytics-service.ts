import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Expense } from '../database/schema';

dayjs.extend(isoWeek);

export interface PeriodSummary {
  total: number;
  count: number;
  average: number;
}

export interface TrendData {
  current: number;
  previous: number;
  percentage: number;
  isIncrease: boolean;
}

export interface CategorySummary {
  category: string;
  amount: number;
  count: number;
  percentage: number;
}

export class AnalyticsService {
  // Get expenses for today
  static getToday(expenses: Expense[]): PeriodSummary {
    const today = dayjs().startOf('day');
    const filtered = expenses.filter((exp) =>
      dayjs(exp.date).isSame(today, 'day')
    );
    return this.calculateSummary(filtered);
  }

  // Get expenses for this week
  static getThisWeek(expenses: Expense[]): PeriodSummary {
    const startOfWeek = dayjs().startOf('isoWeek');
    const endOfWeek = dayjs().endOf('isoWeek');
    const filtered = expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(startOfWeek) && expDate.isBefore(endOfWeek);
    });
    return this.calculateSummary(filtered);
  }

  // Get expenses for this month
  static getThisMonth(expenses: Expense[]): PeriodSummary {
    const startOfMonth = dayjs().startOf('month');
    const endOfMonth = dayjs().endOf('month');
    const filtered = expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(startOfMonth) && expDate.isBefore(endOfMonth);
    });
    return this.calculateSummary(filtered);
  }

  // Get expenses for this year
  static getThisYear(expenses: Expense[]): PeriodSummary {
    const startOfYear = dayjs().startOf('year');
    const endOfYear = dayjs().endOf('year');
    const filtered = expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(startOfYear) && expDate.isBefore(endOfYear);
    });
    return this.calculateSummary(filtered);
  }

  // Calculate trend vs previous period
  static getTrend(expenses: Expense[], period: 'day' | 'week' | 'month' | 'year'): TrendData {
    const now = dayjs();
    let currentStart: dayjs.Dayjs;
    let currentEnd: dayjs.Dayjs;
    let previousStart: dayjs.Dayjs;
    let previousEnd: dayjs.Dayjs;

    switch (period) {
      case 'day':
        currentStart = now.startOf('day');
        currentEnd = now.endOf('day');
        previousStart = now.subtract(1, 'day').startOf('day');
        previousEnd = now.subtract(1, 'day').endOf('day');
        break;
      case 'week':
        currentStart = now.startOf('isoWeek');
        currentEnd = now.endOf('isoWeek');
        previousStart = now.subtract(1, 'week').startOf('isoWeek');
        previousEnd = now.subtract(1, 'week').endOf('isoWeek');
        break;
      case 'month':
        currentStart = now.startOf('month');
        currentEnd = now.endOf('month');
        previousStart = now.subtract(1, 'month').startOf('month');
        previousEnd = now.subtract(1, 'month').endOf('month');
        break;
      case 'year':
        currentStart = now.startOf('year');
        currentEnd = now.endOf('year');
        previousStart = now.subtract(1, 'year').startOf('year');
        previousEnd = now.subtract(1, 'year').endOf('year');
        break;
    }

    const currentExpenses = expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(currentStart) && expDate.isBefore(currentEnd);
    });

    const previousExpenses = expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(previousStart) && expDate.isBefore(previousEnd);
    });

    const current = currentExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const previous = previousExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const percentage = previous === 0 
      ? (current > 0 ? 100 : 0) 
      : ((current - previous) / previous) * 100;

    return {
      current,
      previous,
      percentage: Math.abs(percentage),
      isIncrease: current > previous,
    };
  }

  // Get top N categories
  static getTopCategories(expenses: Expense[], limit: number = 5): CategorySummary[] {
    const categoryMap = new Map<string, { amount: number; count: number }>();

    expenses.forEach((exp) => {
      const existing = categoryMap.get(exp.category) || { amount: 0, count: 0 };
      categoryMap.set(exp.category, {
        amount: existing.amount + exp.amount,
        count: existing.count + 1,
      });
    });

    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const categories: CategorySummary[] = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        count: data.count,
        percentage: total > 0 ? (data.amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit);

    return categories;
  }

  // Get category breakdown for all categories
  static getCategoryBreakdown(expenses: Expense[]): CategorySummary[] {
    return this.getTopCategories(expenses, 999);
  }

  // Helper to calculate summary
  private static calculateSummary(expenses: Expense[]): PeriodSummary {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const count = expenses.length;
    const average = count > 0 ? total / count : 0;

    return { total, count, average };
  }

  // Get expenses for a specific date range
  static getByDateRange(
    expenses: Expense[],
    startDate: string,
    endDate: string
  ): Expense[] {
    const start = dayjs(startDate).startOf('day');
    const end = dayjs(endDate).endOf('day');

    return expenses.filter((exp) => {
      const expDate = dayjs(exp.date);
      return expDate.isAfter(start) && expDate.isBefore(end);
    });
  }
}
