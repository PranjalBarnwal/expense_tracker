import { create } from 'zustand';
import { useExpenseStore } from './expense-store';

export interface AutomationStats {
  totalAutoLogged: number;
  totalAICategorized: number;
  successRate: number;
  topMerchants: Array<{ merchant: string; count: number }>;
  coveragePercentage: number;
}

interface AutomationState {
  stats: AutomationStats;
  
  // Actions
  calculateStats: () => void;
}

export const useAutomationStore = create<AutomationState>((set) => ({
  stats: {
    totalAutoLogged: 0,
    totalAICategorized: 0,
    successRate: 0,
    topMerchants: [],
    coveragePercentage: 0,
  },

  calculateStats: () => {
    const expenses = useExpenseStore.getState().expenses;
    
    // Filter auto-logged expenses
    const autoLogged = expenses.filter((exp) => exp.source === 'sms-auto');
    const totalAutoLogged = autoLogged.length;
    
    // Assume AI categorized if source is sms-auto and category is not 'Others'
    const aiCategorized = autoLogged.filter((exp) => exp.category !== 'Others');
    const totalAICategorized = aiCategorized.length;
    
    // Calculate success rate
    const successRate = totalAutoLogged > 0 
      ? (totalAICategorized / totalAutoLogged) * 100 
      : 0;
    
    // Calculate top merchants from auto-logged expenses
    const merchantCounts: Record<string, number> = {};
    autoLogged.forEach((exp) => {
      const merchant = exp.note.replace('Auto-logged from SMS: ', '').trim();
      merchantCounts[merchant] = (merchantCounts[merchant] || 0) + 1;
    });
    
    const topMerchants = Object.entries(merchantCounts)
      .map(([merchant, count]) => ({ merchant, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    // Calculate coverage percentage (auto-logged vs total)
    const coveragePercentage = expenses.length > 0 
      ? (totalAutoLogged / expenses.length) * 100 
      : 0;
    
    set({
      stats: {
        totalAutoLogged,
        totalAICategorized,
        successRate: Math.round(successRate),
        topMerchants,
        coveragePercentage: Math.round(coveragePercentage),
      },
    });
  },
}));
