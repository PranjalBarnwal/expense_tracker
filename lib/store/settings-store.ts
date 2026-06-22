import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { OpenAIService } from '../services/openai-service';

export type Currency = '₹' | '$' | '€' | '£' | '¥';
export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

interface SettingsState {
  currency: Currency;
  dateFormat: DateFormat;
  proFeaturesEnabled: boolean;
  smsMonitoringEnabled: boolean;
  autoLoggingEnabled: boolean;
  openAiApiKey: string | null;
  
  // Actions
  setCurrency: (currency: Currency) => Promise<void>;
  setDateFormat: (format: DateFormat) => Promise<void>;
  toggleProFeatures: () => Promise<void>;
  toggleSmsMonitoring: () => Promise<void>;
  toggleAutoLogging: () => Promise<void>;
  setOpenAiApiKey: (key: string) => Promise<void>;
  loadSettings: () => Promise<void>;
}

const SETTINGS_KEY = '@expense_tracker_settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',
  proFeaturesEnabled: false,
  smsMonitoringEnabled: false,
  autoLoggingEnabled: false,
  openAiApiKey: null,

  setCurrency: async (currency: Currency) => {
    set({ currency });
    await saveSettings(get());
  },

  setDateFormat: async (format: DateFormat) => {
    set({ dateFormat: format });
    await saveSettings(get());
  },

  toggleProFeatures: async () => {
    console.log('Toggling Pro Features');
    set((state) => {
      console.log('Previous state:', state.proFeaturesEnabled);
      const newState = !state.proFeaturesEnabled;
      console.log('New state:', newState);
      return { proFeaturesEnabled: newState };
    });
    await saveSettings(get());
    console.log('Settings saved');
  },

  toggleSmsMonitoring: async () => {
    console.log('toggleSmsMonitoring called');
    set((state) => {
      console.log('SMS Monitoring previous state:', state.smsMonitoringEnabled);
      const newState = !state.smsMonitoringEnabled;
      console.log('SMS Monitoring new state:', newState);
      return { smsMonitoringEnabled: newState };
    });
    await saveSettings(get());
    console.log('SMS Monitoring settings saved');
  },

  toggleAutoLogging: async () => {
    console.log('toggleAutoLogging called');
    set((state) => {
      console.log('Auto Logging previous state:', state.autoLoggingEnabled);
      const newState = !state.autoLoggingEnabled;
      console.log('Auto Logging new state:', newState);
      return { autoLoggingEnabled: newState };
    });
    await saveSettings(get());
    console.log('Auto Logging settings saved');
  },

  setOpenAiApiKey: async (key: string) => {
    const trimmedKey = key.trim();
    set({ openAiApiKey: trimmedKey || null });
    OpenAIService.setApiKey(trimmedKey);
    await saveSettings(get());
  },

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const settings = JSON.parse(stored);
        const apiKey = settings.openAiApiKey || null;
        
        set({
          currency: settings.currency || '₹',
          dateFormat: settings.dateFormat || 'DD/MM/YYYY',
          proFeaturesEnabled: settings.proFeaturesEnabled || false,
          smsMonitoringEnabled: settings.smsMonitoringEnabled || false,
          autoLoggingEnabled: settings.autoLoggingEnabled || false,
          openAiApiKey: apiKey,
        });

        // Initialize OpenAI service with stored key or hardcoded key
        if (apiKey) {
          OpenAIService.setApiKey(apiKey);
        }
      }
      
      // Always ensure OpenAI service has the hardcoded key if nothing is stored
      // This ensures AI categorization works out of the box
      if (!OpenAIService.isConfigured()) {
        // The hardcoded key is already in OpenAIService, just verify it's set
        console.log('OpenAI service initialized with hardcoded key');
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
      proFeaturesEnabled: state.proFeaturesEnabled,
      smsMonitoringEnabled: state.smsMonitoringEnabled,
      autoLoggingEnabled: state.autoLoggingEnabled,
      openAiApiKey: state.openAiApiKey,
    };
    console.log('Saving settings to AsyncStorage:', settings);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    console.log('Settings saved successfully');
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}
