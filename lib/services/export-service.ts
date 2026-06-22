import dayjs from 'dayjs';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Expense } from '../database/schema';

export class ExportService {
  static async exportToCSV(expenses: Expense[]): Promise<void> {
    if (expenses.length === 0) {
      throw new Error('No expenses to export');
    }

    // Create CSV content
    const header = 'Date,Amount,Category,Note,Payment Method,Source\n';
    const rows = expenses.map(expense => {
      const date = dayjs(expense.date).format('YYYY-MM-DD HH:mm:ss');
      const amount = expense.amount.toFixed(2);
      const category = `"${expense.category}"`;
      const note = `"${expense.note.replace(/"/g, '""')}"`;
      const paymentMethod = expense.paymentMethod;
      const source = expense.source;
      
      return `${date},${amount},${category},${note},${paymentMethod},${source}`;
    }).join('\n');

    const csv = header + rows;

    // Generate filename with timestamp
    const timestamp = dayjs().format('YYYY-MM-DD_HH-mm-ss');
    const filename = `expenses_${timestamp}.csv`;

    try {
      // Create file using new FileSystem API
      const file = new File(Paths.document, filename);
      file.create();
      file.write(csv);

      // Check if sharing is available
      const isSharingAvailable = await Sharing.isAvailableAsync();
      if (isSharingAvailable) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Expenses',
          UTI: 'public.comma-separated-values-text',
        });
      } else {
        throw new Error('Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }

  static getExportSummary(expenses: Expense[]): {
    count: number;
    total: number;
    dateRange: string;
  } {
    if (expenses.length === 0) {
      return {
        count: 0,
        total: 0,
        dateRange: 'No expenses',
      };
    }

    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const dates = expenses.map(exp => dayjs(exp.date)).sort((a, b) => a.unix() - b.unix());
    const oldest = dates[0];
    const newest = dates[dates.length - 1];
    const dateRange = `${oldest.format('MMM D, YYYY')} - ${newest.format('MMM D, YYYY')}`;

    return {
      count: expenses.length,
      total,
      dateRange,
    };
  }
}
