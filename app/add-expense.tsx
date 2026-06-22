import { Button } from '@/components/ui/button';
import { Picker } from '@/components/ui/picker';
import { TextInput } from '@/components/ui/text-input';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CATEGORIES, Category, PAYMENT_METHODS, PaymentMethod } from '@/lib/database/schema';
import { useExpenseStore } from '@/lib/store/expense-store';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AddExpenseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const { addExpense, updateExpense, expenses, loading } = useExpenseStore();

  // Edit mode
  const expenseId = params.id ? Number(params.id) : null;
  const existingExpense = expenseId ? expenses.find((e) => e.id === expenseId) : null;

  // Form state
  const [amount, setAmount] = useState(existingExpense?.amount.toString() || '');
  const [category, setCategory] = useState<string>(existingExpense?.category || '');
  const [note, setNote] = useState(existingExpense?.note || '');
  const [date, setDate] = useState(existingExpense ? new Date(existingExpense.date) : new Date());
  const [paymentMethod, setPaymentMethod] = useState<string>(existingExpense?.paymentMethod || '');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Validation
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }

    if (!category) {
      newErrors.category = 'Please select a category';
    }

    if (!note.trim()) {
      newErrors.note = 'Please enter a note';
    }

    if (!paymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const expenseData = {
        amount: Number(amount),
        category: category as Category,
        note: note.trim(),
        date: dayjs(date).toISOString(),
        paymentMethod: paymentMethod as PaymentMethod,
        source: 'manual' as const,
      };

      if (expenseId) {
        await updateExpense(expenseId, expenseData);
        Alert.alert('Success', 'Expense updated successfully');
      } else {
        await addExpense(expenseData);
        Alert.alert('Success', 'Expense added successfully');
      }

      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save expense');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[Typography.callout, { color: colors.tint }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[Typography.headline, { color: colors.text }]}>
          {expenseId ? 'Edit Expense' : 'Add Expense'}
        </Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          error={errors.amount}
        />

        <Picker
          label="Category"
          value={category}
          options={CATEGORIES}
          onSelect={setCategory}
          error={errors.category}
        />

        <TextInput
          label="Note"
          value={note}
          onChangeText={setNote}
          placeholder="What did you spend on?"
          error={errors.note}
        />

        <View style={styles.dateContainer}>
          <Text style={[styles.label, { color: colors.text }, Typography.subheadline]}>Date</Text>
          <TouchableOpacity
            style={[styles.dateButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.cardBorder }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={[Typography.body, { color: colors.text }]}>
              {dayjs(date).format('MMM D, YYYY • h:mm A')}
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="datetime"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
          />
        )}

        <Picker
          label="Payment Method"
          value={paymentMethod}
          options={PAYMENT_METHODS}
          onSelect={setPaymentMethod}
          error={errors.paymentMethod}
        />

        <Button
          title={expenseId ? 'Update Expense' : 'Add Expense'}
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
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
  dateContainer: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  dateButton: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
});
