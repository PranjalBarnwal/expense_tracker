import dayjs from 'dayjs';
import { create } from 'zustand';
import { Category, PaymentMethod } from '../database/schema';

export type TimeFilter = 'all' | 'today' | 'week' | 'month' | 'year' | 'custom';

export interface FilterState {
  timeFilter: TimeFilter;
  startDate: string | null;
  endDate: string | null;
  categories: Category[];
  paymentMethods: PaymentMethod[];
  searchQuery: string;

  // Actions
  setTimeFilter: (filter: TimeFilter) => void;
  setCustomDateRange: (startDate: string, endDate: string) => void;
  toggleCategory: (category: Category) => void;
  togglePaymentMethod: (method: PaymentMethod) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  hasActiveFilters: () => boolean;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  timeFilter: 'all',
  startDate: null,
  endDate: null,
  categories: [],
  paymentMethods: [],
  searchQuery: '',

  setTimeFilter: (filter: TimeFilter) => {
    let startDate: string | null = null;
    let endDate: string | null = null;

    const now = dayjs();

    switch (filter) {
      case 'today':
        startDate = now.startOf('day').toISOString();
        endDate = now.endOf('day').toISOString();
        break;
      case 'week':
        startDate = now.startOf('isoWeek').toISOString();
        endDate = now.endOf('isoWeek').toISOString();
        break;
      case 'month':
        startDate = now.startOf('month').toISOString();
        endDate = now.endOf('month').toISOString();
        break;
      case 'year':
        startDate = now.startOf('year').toISOString();
        endDate = now.endOf('year').toISOString();
        break;
      case 'custom':
        // Keep existing dates
        startDate = get().startDate;
        endDate = get().endDate;
        break;
      case 'all':
      default:
        startDate = null;
        endDate = null;
        break;
    }

    set({ timeFilter: filter, startDate, endDate });
  },

  setCustomDateRange: (startDate: string, endDate: string) => {
    set({
      timeFilter: 'custom',
      startDate: dayjs(startDate).startOf('day').toISOString(),
      endDate: dayjs(endDate).endOf('day').toISOString(),
    });
  },

  toggleCategory: (category: Category) => {
    set((state) => {
      const categories = state.categories.includes(category)
        ? state.categories.filter((c) => c !== category)
        : [...state.categories, category];
      return { categories };
    });
  },

  togglePaymentMethod: (method: PaymentMethod) => {
    set((state) => {
      const paymentMethods = state.paymentMethods.includes(method)
        ? state.paymentMethods.filter((m) => m !== method)
        : [...state.paymentMethods, method];
      return { paymentMethods };
    });
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  clearFilters: () => {
    set({
      timeFilter: 'all',
      startDate: null,
      endDate: null,
      categories: [],
      paymentMethods: [],
      searchQuery: '',
    });
  },

  hasActiveFilters: () => {
    const state = get();
    return (
      state.timeFilter !== 'all' ||
      state.categories.length > 0 ||
      state.paymentMethods.length > 0 ||
      state.searchQuery.trim() !== ''
    );
  },
}));
