import dayjs from 'dayjs';
import { Expense } from '../database/schema';
import { AnalyticsService } from './analytics-service';

export interface Insight {
  type: 'increase' | 'decrease' | 'pattern' | 'category' | 'info';
  title: string;
  description: string;
  icon: string;
}

export class InsightsService {
  static generateInsights(expenses: Expense[]): Insight[] {
    const insights: Insight[] = [];

    if (expenses.length === 0) return insights;

    // Spending trend insight
    const weekTrend = AnalyticsService.getTrend(expenses, 'week');
    if (weekTrend.percentage > 20) {
      insights.push({
        type: weekTrend.isIncrease ? 'increase' : 'decrease',
        title: `${weekTrend.isIncrease ? 'Increased' : 'Decreased'} Spending`,
        description: `Your spending ${weekTrend.isIncrease ? 'increased' : 'decreased'} by ${weekTrend.percentage.toFixed(0)}% this week compared to last week.`,
        icon: weekTrend.isIncrease ? 'arrow.up' : 'arrow.down',
      });
    }

    // Top category insight
    const topCategories = AnalyticsService.getTopCategories(expenses, 1);
    if (topCategories.length > 0) {
      const top = topCategories[0];
      insights.push({
        type: 'category',
        title: 'Top Spending Category',
        description: `${top.category} accounts for ${top.percentage.toFixed(0)}% of your total spending (₹${top.amount.toFixed(2)}).`,
        icon: 'chart.pie.fill',
      });
    }

    // Average daily spending
    const thisMonth = AnalyticsService.getThisMonth(expenses);
    const daysInMonth = dayjs().daysInMonth();
    const avgDaily = thisMonth.total / daysInMonth;
    if (avgDaily > 0) {
      insights.push({
        type: 'info',
        title: 'Daily Average This Month',
        description: `You're spending an average of ₹${avgDaily.toFixed(2)} per day this month.`,
        icon: 'calendar',
      });
    }

    // Day of week pattern
    const dayPattern = this.getMostExpensiveDay(expenses);
    if (dayPattern) {
      insights.push({
        type: 'pattern',
        title: 'Spending Pattern',
        description: `You tend to spend more on ${dayPattern.day}s (₹${dayPattern.average.toFixed(2)} on average).`,
        icon: 'chart.bar.fill',
      });
    }

    // Recent spending surge
    const last3Days = expenses.filter((exp) =>
      dayjs(exp.date).isAfter(dayjs().subtract(3, 'days'))
    );
    const last3DaysTotal = last3Days.reduce((sum, exp) => sum + exp.amount, 0);
    const monthlyAvg = thisMonth.total / dayjs().date();
    const expected3Days = monthlyAvg * 3;

    if (last3DaysTotal > expected3Days * 1.5 && last3Days.length > 0) {
      insights.push({
        type: 'increase',
        title: 'Recent Spending Surge',
        description: `You've spent ₹${last3DaysTotal.toFixed(2)} in the last 3 days, which is higher than your average.`,
        icon: 'exclamationmark.triangle',
      });
    }

    return insights.slice(0, 4); // Return max 4 insights
  }

  private static getMostExpensiveDay(expenses: Expense[]): { day: string; average: number } | null {
    const dayTotals = new Map<number, { total: number; count: number }>();

    expenses.forEach((exp) => {
      const day = dayjs(exp.date).day(); // 0 = Sunday, 6 = Saturday
      const existing = dayTotals.get(day) || { total: 0, count: 0 };
      dayTotals.set(day, {
        total: existing.total + exp.amount,
        count: existing.count + 1,
      });
    });

    let maxDay = -1;
    let maxAverage = 0;

    dayTotals.forEach((data, day) => {
      const average = data.total / data.count;
      if (average > maxAverage) {
        maxAverage = average;
        maxDay = day;
      }
    });

    if (maxDay === -1) return null;

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return {
      day: dayNames[maxDay],
      average: maxAverage,
    };
  }
}
