import dayjs from 'dayjs';
import { Expense } from '../database/schema';
import { FilterState } from '../store/filter-store';

export class FilterService {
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

  static getActiveFilterCount(filters: FilterState): number {
    let count = 0;
    if (filters.timeFilter !== 'all') count++;
    count += filters.categories.length;
    count += filters.paymentMethods.length;
    if (filters.searchQuery.trim()) count++;
    return count;
  }

  static getFilterSummary(filters: FilterState): string[] {
    const summary: string[] = [];

    if (filters.timeFilter !== 'all') {
      if (filters.timeFilter === 'custom' && filters.startDate && filters.endDate) {
        summary.push(
          `${dayjs(filters.startDate).format('MMM D')} - ${dayjs(filters.endDate).format('MMM D')}`
        );
      } else {
        summary.push(filters.timeFilter.charAt(0).toUpperCase() + filters.timeFilter.slice(1));
      }
    }

    if (filters.categories.length > 0) {
      summary.push(`${filters.categories.length} ${filters.categories.length === 1 ? 'category' : 'categories'}`);
    }

    if (filters.paymentMethods.length > 0) {
      summary.push(`${filters.paymentMethods.length} payment ${filters.paymentMethods.length === 1 ? 'method' : 'methods'}`);
    }

    if (filters.searchQuery.trim()) {
      summary.push(`Search: "${filters.searchQuery}"`);
    }

    return summary;
  }
}
