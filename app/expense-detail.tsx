import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useExpenseStore } from '@/lib/store/expense-store';
import dayjs from 'dayjs';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExpenseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { expenses, deleteExpense, loading } = useExpenseStore();

  const expenseId = Number(params.id);
  const expense = expenses.find((e) => e.id === expenseId);

  if (!expense) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.cardBorder }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[Typography.callout, { color: colors.tint }]}>Back</Text>
          </TouchableOpacity>
          <Text style={[Typography.headline, { color: colors.text }]}>Expense</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={[Typography.body, { color: colors.textSecondary }]}>
            Expense not found
          </Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(expenseId);
              Alert.alert('Success', 'Expense deleted successfully');
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete expense');
            }
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    router.push({ pathname: '/add-expense', params: { id: expenseId } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[Typography.callout, { color: colors.tint }]}>Back</Text>
        </TouchableOpacity>
        <Text style={[Typography.headline, { color: colors.text }]}>Expense Details</Text>
        <TouchableOpacity onPress={handleEdit}>
          <IconSymbol name="pencil" size={20} color={colors.tint} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Card style={styles.amountCard}>
          <Text style={[Typography.caption1, { color: colors.textSecondary, textAlign: 'center' }]}>
            AMOUNT
          </Text>
          <Text style={[Typography.largeTitle, { color: colors.error, textAlign: 'center', marginTop: Spacing.sm }]}>
            ₹{expense.amount.toFixed(2)}
          </Text>
        </Card>

        <Card>
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Note</Text>
            <Text style={[Typography.body, { color: colors.text, flex: 1, textAlign: 'right' }]}>
              {expense.note}
            </Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Category</Text>
            <Text style={[Typography.body, { color: colors.text }]}>{expense.category}</Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Payment Method</Text>
            <Text style={[Typography.body, { color: colors.text }]}>{expense.paymentMethod}</Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Date</Text>
            <Text style={[Typography.body, { color: colors.text }]}>
              {dayjs(expense.date).format('MMM D, YYYY')}
            </Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Time</Text>
            <Text style={[Typography.body, { color: colors.text }]}>
              {dayjs(expense.date).format('h:mm A')}
            </Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
          
          <View style={styles.detailRow}>
            <Text style={[Typography.subheadline, { color: colors.textSecondary }]}>Source</Text>
            <View style={[styles.badge, { backgroundColor: expense.source === 'manual' ? colors.backgroundSecondary : colors.tint }]}>
              <Text style={[Typography.caption1, { color: expense.source === 'manual' ? colors.text : '#ffffff' }]}>
                {expense.source === 'manual' ? 'Manual' : 'SMS Auto'}
              </Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: Spacing.lg }}>
          <View style={styles.detailRow}>
            <Text style={[Typography.caption2, { color: colors.textSecondary }]}>Created</Text>
            <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
              {dayjs(expense.createdAt).format('MMM D, YYYY • h:mm A')}
            </Text>
          </View>
          {expense.updatedAt !== expense.createdAt && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.cardBorder, marginVertical: Spacing.xs }]} />
              <View style={styles.detailRow}>
                <Text style={[Typography.caption2, { color: colors.textSecondary }]}>Updated</Text>
                <Text style={[Typography.caption2, { color: colors.textSecondary }]}>
                  {dayjs(expense.updatedAt).format('MMM D, YYYY • h:mm A')}
                </Text>
              </View>
            </>
          )}
        </Card>

        <Button
          title="Delete Expense"
          onPress={handleDelete}
          variant="danger"
          loading={loading}
          style={styles.deleteButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl + (Platform.OS === 'ios' ? 40 : 0),
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountCard: {
    paddingVertical: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  deleteButton: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.xxl,
  },
});
