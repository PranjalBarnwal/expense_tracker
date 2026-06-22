import { Card } from '@/components/ui/card';
import { FAB } from '@/components/ui/fab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ExportService } from '@/lib/services/export-service';
import { useExpenseStore } from '@/lib/store/expense-store';
import { useSettingsStore } from '@/lib/store/settings-store';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, clearAllExpenses, loading } = useExpenseStore();
  const { loadSettings } = useSettingsStore();

  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const handleExportCSV = async () => {
    if (expenses.length === 0) {
      Alert.alert('No Data', 'There are no expenses to export.');
      return;
    }

    const summary = ExportService.getExportSummary(expenses);
    
    Alert.alert(
      'Export to CSV',
      `Export ${summary.count} expenses (Total: ₹${summary.total.toFixed(2)})\n${summary.dateRange}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            setExporting(true);
            try {
              await ExportService.exportToCSV(expenses);
              Alert.alert('Success', 'Expenses exported successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to export expenses. Please try again.');
            } finally {
              setExporting(false);
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all expenses? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllExpenses();
              Alert.alert('Success', 'All expenses have been cleared.');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear expenses.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Data Management */}
        <Text style={[Typography.title3, { color: colors.text, marginBottom: Spacing.md }]}>
          Data Management
        </Text>

        <Card style={styles.section}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={handleExportCSV}
            disabled={exporting || expenses.length === 0}
          >
            <View style={styles.settingLeft}>
              <IconSymbol name="arrow.down.doc" size={24} color={colors.info} />
              <View style={styles.settingText}>
                <Text style={[Typography.callout, { color: colors.text }]}>Export to CSV</Text>
                <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
                  {expenses.length} expenses • Save to device
                </Text>
              </View>
            </View>
            <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

          <TouchableOpacity style={styles.settingRow} onPress={handleClearData} disabled={loading}>
            <View style={styles.settingLeft}>
              <IconSymbol name="trash" size={24} color={colors.error} />
              <View style={styles.settingText}>
                <Text style={[Typography.callout, { color: colors.error }]}>Clear All Data</Text>
                <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
                  Delete all expenses permanently
                </Text>
              </View>
            </View>
            <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </Card>

        {/* About */}
        <Text style={[Typography.title3, { color: colors.text, marginBottom: Spacing.md, marginTop: Spacing.lg }]}>
          About
        </Text>

        <Card>
          <View style={styles.aboutRow}>
            <Text style={[Typography.callout, { color: colors.text }]}>Version</Text>
            <Text style={[Typography.callout, { color: colors.textSecondary }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

          <View style={styles.aboutRow}>
            <Text style={[Typography.callout, { color: colors.text }]}>Total Expenses</Text>
            <Text style={[Typography.callout, { color: colors.tint }]}>{expenses.length}</Text>
          </View>
        </Card>
      </ScrollView>

      <FAB onPress={() => router.push('/add-expense')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.md,
    paddingBottom: 100,
  },
  section: {
    marginBottom: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
});
