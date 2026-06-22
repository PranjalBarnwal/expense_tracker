import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type Currency = '₹' | '$' | '€' | '£' | '¥';
export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

interface SettingsState {
  currency: Currency;
  dateFormat: DateFormat;
  
  // Actions
  setCurrency: (currency: Currency) => Promise<void>;
  setDateFormat: (format: DateFormat) => Promise<void>;
  loadSettings: () => Promise<void>;
}

const SETTINGS_KEY = '@expense_tracker_settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',

  setCurrency: async (currency: Currency) => {
    set({ currency });
    await saveSettings(get());
  },

  setDateFormat: async (format: DateFormat) => {
    set({ dateFormat: format });
    await saveSettings(get());
  },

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
}));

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
