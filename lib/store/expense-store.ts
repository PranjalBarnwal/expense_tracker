import { create } from 'zustand';
import { ExpenseRepository } from '../database/repository';
import { Expense, NewExpense } from '../database/schema';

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

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  error: null,

  fetchExpenses: async () => {
    set({ loading: true, error: null });
    try {
      const expenses = await ExpenseRepository.getAll();
      set({ expenses, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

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
}));
