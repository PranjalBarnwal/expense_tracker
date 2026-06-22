# Add & Edit Expense Feature

## Overview

The add/edit expense screen handles both creating new expenses and editing existing ones through a single modal interface with form validation.

**File:** `app/add-expense.tsx`

---

## Dual Mode Operation

### Edit Mode Detection (lines 15-17)

```typescript
const expenseId = params.id ? Number(params.id) : null;
const existingExpense = expenseId ? expenses.find((e) => e.id === expenseId) : null;
```

**Logic:**
- If `id` param exists → Edit mode
- If no `id` param → Add mode
- Loads existing expense data if editing

### Form Initialization (lines 19-25)

```typescript
const [amount, setAmount] = useState(existingExpense?.amount.toString() || '');
const [category, setCategory] = useState<string>(existingExpense?.category || '');
const [note, setNote] = useState(existingExpense?.note || '');
const [date, setDate] = useState(existingExpense ? new Date(existingExpense.date) : new Date());
const [paymentMethod, setPaymentMethod] = useState<string>(existingExpense?.paymentMethod || '');
const [showDatePicker, setShowDatePicker] = useState(false);
```

**Pattern:** Use existing values if editing, empty strings if adding

---

## Form Fields

### 1. Amount Input

**File:** `app/add-expense.tsx` (lines 103-109)

```typescript
<TextInput
  label="Amount (₹)"
  value={amount}
  onChangeText={setAmount}
  keyboardType="decimal-pad"
  placeholder="0.00"
  error={errors.amount}
/>
```

**TextInput Component:** `components/ui/text-input.tsx`

Features:
- Numeric keyboard for amount entry
- Decimal support
- Currency symbol in label
- Error message display
- Custom styling with theme colors

**Validation (lines 34-36):**

```typescript
if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
  newErrors.amount = 'Please enter a valid amount';
}
```

Checks:
- Not empty
- Is a number
- Greater than zero

---

### 2. Category Picker

**Lines 111-116:**

```typescript
<Picker
  label="Category"
  value={category}
  options={CATEGORIES}
  onSelect={setCategory}
  error={errors.category}
/>
```

**Picker Component:** `components/ui/picker.tsx`

Features:
- Native dropdown on Android
- Wheel picker on iOS
- List of 11 predefined categories
- Theme-aware styling
- Error state styling

**Categories from Schema:** `lib/database/schema.ts` (lines 12-24)

```typescript
export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Personal Care',
  'Others',
] as const;
```

**Validation (lines 38-40):**

```typescript
if (!category) {
  newErrors.category = 'Please select a category';
}
```

---

### 3. Note Input

**Lines 118-124:**

```typescript
<TextInput
  label="Note"
  value={note}
  onChangeText={setNote}
  placeholder="What did you spend on?"
  error={errors.note}
/>
```

Features:
- Free text input
- Helpful placeholder
- Required field with validation

**Validation (lines 42-44):**

```typescript
if (!note.trim()) {
  newErrors.note = 'Please enter a note';
}
```

Checks:
- Not empty
- Trims whitespace (prevents spaces-only)

---

### 4. Date & Time Picker

**Lines 126-142:**

```typescript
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
```

**Library:** `@react-native-community/datetimepicker` (v9.1.0)

Features:
- Combined date and time picker
- Native UI on both platforms
- Format: "Jan 15, 2024 • 2:30 PM"
- Defaults to current date/time
- iOS: Spinner picker
- Android: Modal picker

**Date Change Handler (lines 96-101):**

```typescript
const onDateChange = (event: any, selectedDate?: Date) => {
  setShowDatePicker(Platform.OS === 'ios');
  if (selectedDate) {
    setDate(selectedDate);
  }
};
```

**Platform Behavior:**
- iOS: Keeps picker visible (inline)
- Android: Closes after selection

---

### 5. Payment Method Picker

**Lines 144-150:**

```typescript
<Picker
  label="Payment Method"
  value={paymentMethod}
  options={PAYMENT_METHODS}
  onSelect={setPaymentMethod}
  error={errors.paymentMethod}
/>
```

**Payment Methods from Schema:** `lib/database/schema.ts` (line 26)

```typescript
export const PAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Bank'] as const;
```

**Validation (lines 46-48):**

```typescript
if (!paymentMethod) {
  newErrors.paymentMethod = 'Please select a payment method';
}
```

---

## Form Validation

### Validation Function (lines 32-51)

```typescript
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
```

**Pattern:**
- Collects all errors before displaying
- Returns boolean for submission check
- Updates error state for UI display

---

## Form Submission

### Submit Handler (lines 53-76)

```typescript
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
```

**Flow:**
1. Validate all fields
2. Stop if validation fails
3. Build expense data object
4. Check edit vs add mode
5. Call appropriate store action
6. Show success alert
7. Navigate back
8. Catch and show error if fails

**Data Transformations:**
- `amount`: String → Number
- `date`: Date → ISO string
- `note`: Trim whitespace
- `source`: Always 'manual'

---

## Header with Cancel Button

**Lines 80-93:**

```typescript
<View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.cardBorder }]}>
  <TouchableOpacity onPress={() => router.back()}>
    <Text style={[Typography.callout, { color: colors.tint }]}>Cancel</Text>
  </TouchableOpacity>
  <Text style={[Typography.headline, { color: colors.text }]}>
    {expenseId ? 'Edit Expense' : 'Add Expense'}
  </Text>
  <View style={{ width: 60 }} />
</View>
```

**Layout:**
- Cancel button (left)
- Title (center) - changes based on mode
- Empty view (right) for centering

---

## Submit Button

**Lines 152-157:**

```typescript
<Button
  title={expenseId ? 'Update Expense' : 'Add Expense'}
  onPress={handleSubmit}
  loading={loading}
  style={styles.submitButton}
/>
```

**Button Component:** `components/ui/button.tsx`

Features:
- Changes text based on mode
- Shows loading spinner during save
- Disabled while loading
- Primary variant (theme color)

---

## Keyboard Handling

**ScrollView Configuration (lines 95-99):**

```typescript
<ScrollView
  style={styles.content}
  contentContainerStyle={styles.contentContainer}
  keyboardShouldPersistTaps="handled"
>
```

**keyboardShouldPersistTaps="handled":**
- Allows tapping pickers/buttons without dismissing keyboard
- Better UX for form filling

---

## Styling

**Lines 160-186:**

```typescript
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
```

**Key Styles:**
- iOS safe area compensation in header
- Consistent spacing throughout
- Date button styled like input field
- Submit button with top margin

---

## Navigation Patterns

### Opening Add Expense
```
From any screen with FAB
  ↓
User taps FAB
  ↓
router.push('/add-expense')
  ↓
Modal slides up
  ↓
Empty form ready
```

### Opening Edit Expense
```
From expense detail screen
  ↓
User taps "Edit" button
  ↓
router.push({ pathname: '/add-expense', params: { id: expense.id } })
  ↓
Modal slides up
  ↓
Form pre-filled with expense data
```

---

## Error Display

### Field-Level Errors

Each input component shows errors below the field:

```typescript
// TextInput component (components/ui/text-input.tsx)
{error && (
  <Text style={[styles.errorText, { color: colors.error }]}>
    {error}
  </Text>
)}
```

**Visual Feedback:**
- Red error text
- Appears below field
- Clears when user fixes issue

### Submission Errors

```typescript
catch (error) {
  Alert.alert('Error', 'Failed to save expense');
}
```

**User Experience:**
- Native alert dialog
- Clear error message
- User must dismiss to continue

---

## User Experience Flow

### Adding New Expense

```
1. User taps FAB
2. Modal opens with empty form
3. User enters amount: "500"
4. User selects category: "Food & Dining"
5. User types note: "Dinner at restaurant"
6. User taps date picker → selects yesterday 8 PM
7. User selects payment: "UPI"
8. User taps "Add Expense"
9. Validation passes
10. Expense saved to database
11. Success alert shown
12. Modal closes
13. User back on previous screen
14. New expense appears in list
```

### Editing Existing Expense

```
1. User taps expense in list
2. Detail screen opens
3. User taps "Edit"
4. Modal opens with pre-filled form
5. User changes amount: "500" → "550"
6. User taps "Update Expense"
7. Validation passes
8. Expense updated in database
9. Success alert shown
10. Modal closes
11. Detail screen shows updated amount
```

---

## Validation Error Handling

### Example: Empty Amount

```
1. User skips amount field
2. User taps submit
3. validate() runs
4. amount check fails
5. Error object: { amount: 'Please enter a valid amount' }
6. errors state updated
7. TextInput renders error message
8. Submit stops (early return)
9. User enters amount
10. Error clears on next keystroke
```

---

## Edge Cases Handled

1. **Empty strings** - Trimmed and validated
2. **Negative amounts** - Rejected by validation
3. **Zero amount** - Rejected by validation
4. **Non-numeric amount** - Rejected (isNaN check)
5. **Whitespace-only note** - Rejected (trim check)
6. **Future dates** - Allowed (user might pre-log)
7. **Past dates** - Allowed (user might backfill)
8. **No category selected** - Required field
9. **No payment method** - Required field
10. **Network errors** - Caught and shown in alert

---

## Accessibility

- **Labels** clearly identify each field
- **Placeholders** provide guidance
- **Error messages** specific and helpful
- **Button text** changes based on context
- **Loading states** prevent double-submission
- **Keyboard types** match input (decimal-pad for amount)

---

## Testing Checklist

**Add Mode:**
- [ ] Form opens empty
- [ ] All fields required
- [ ] Amount validation works
- [ ] Category picker shows all options
- [ ] Date picker defaults to now
- [ ] Payment method picker works
- [ ] Submit creates expense
- [ ] Success alert shown
- [ ] Modal closes after submit
- [ ] Loading spinner shows

**Edit Mode:**
- [ ] Form pre-fills with expense data
- [ ] Amount shows as editable number
- [ ] Category pre-selected
- [ ] Note pre-filled
- [ ] Date shows expense date
- [ ] Payment method pre-selected
- [ ] Can change any field
- [ ] Submit updates expense
- [ ] Original data preserved if canceled

**Validation:**
- [ ] Empty amount → error
- [ ] Zero amount → error
- [ ] Negative amount → error
- [ ] Non-number amount → error
- [ ] Empty category → error
- [ ] Empty note → error
- [ ] Whitespace-only note → error
- [ ] Empty payment method → error
- [ ] All errors can be cleared

**Platform Specific:**
- [ ] iOS date picker inline
- [ ] Android date picker modal
- [ ] iOS safe area correct
- [ ] Android back button closes modal
- [ ] Keyboard handling works on both
