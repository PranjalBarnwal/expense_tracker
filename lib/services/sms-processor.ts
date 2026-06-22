import { useExpenseStore } from '../store/expense-store';
import { useSettingsStore } from '../store/settings-store';
import { OpenAIService } from './openai-service';
import { SMSService } from './sms-service';

export class SMSProcessor {
  /**
   * Process an incoming SMS message
   */
  static async processSMS(body: string, address: string): Promise<boolean> {
    // Check if pro features and auto-logging are enabled
    const settings = useSettingsStore.getState();
    if (!settings.proFeaturesEnabled || !settings.autoLoggingEnabled) {
      return false;
    }

    // Check if SMS monitoring is enabled
    if (!settings.smsMonitoringEnabled) {
      return false;
    }

    // Parse the SMS
    const transaction = SMSService.parseTransactionSMS(body);
    if (!transaction) {
      return false;
    }

    try {
      // Categorize using AI if API key is configured
      let category = 'Others';
      if (OpenAIService.isConfigured()) {
        // Pass the original SMS text for better categorization
        const result = await OpenAIService.categorizeFromSMS(
          body,
          transaction.amount
        );
        category = result.category;
      }

      // Create the expense
      const expenseStore = useExpenseStore.getState();
      await expenseStore.addExpense({
        amount: transaction.amount,
        category,
        note: transaction.note,
        date: transaction.date.toISOString(),
        paymentMethod: 'UPI', // Default to UPI for SMS transactions
        source: 'sms-auto',
      });

      console.log('SMS auto-logged:', transaction);
      return true;
    } catch (error) {
      console.error('Failed to process SMS:', error);
      return false;
    }
  }

  /**
   * Test SMS processing with a sample message
   */
  static async testSMSProcessing(testMessage: string): Promise<{
    success: boolean;
    transaction: any;
    category?: string;
    error?: string;
  }> {
    try {
      console.log('=== SMS Processing Test ===');
      console.log('Input SMS:', testMessage);
      
      const transaction = SMSService.parseTransactionSMS(testMessage);
      
      if (!transaction) {
        return {
          success: false,
          transaction: null,
          error: 'Could not parse transaction from message',
        };
      }

      console.log('Parsed transaction:', transaction);

      let category = 'Others';
      if (OpenAIService.isConfigured()) {
        // Pass the original SMS text for better categorization
        const result = await OpenAIService.categorizeFromSMS(
          testMessage,
          transaction.amount
        );
        category = result.category;
      }

      return {
        success: true,
        transaction,
        category,
      };
    } catch (error) {
      return {
        success: false,
        transaction: null,
        error: (error as Error).message,
      };
    }
  }
}
