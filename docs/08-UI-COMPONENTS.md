# UI Components Library

## Overview

The app uses a custom component library built on React Native primitives with consistent theming and reusability.

**Location:** `components/ui/`

---

## Design System

### Theme System

**File:** `constants/theme.ts`

#### Color Palettes

```typescript
export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
    // ... more colors
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#0a7ea4',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#0a7ea4',
    // ... more colors
  },
};
```

**Usage in Components:**

```typescript
const colorScheme = useColorScheme();
const colors = Colors[colorScheme ?? 'dark'];

<Text style={{ color: colors.text }}>Hello</Text>
```

#### Typography System

```typescript
export const Typography = {
  largeTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700' as const,
  },
  title1: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  title2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  title3: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600' as const,
  },
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  callout: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '400' as const,
  },
  subheadline: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  caption1: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  caption2: {
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '400' as const,
  },
};
```

**Based on:** iOS Human Interface Guidelines

**Usage:**

```typescript
<Text style={[Typography.headline, { color: colors.text }]}>
  Total Expenses
</Text>
```

#### Spacing System

```typescript
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
```

**Consistent spacing throughout app:**

```typescript
<View style={{ padding: Spacing.md, marginTop: Spacing.lg }}>
```

#### Border Radius

```typescript
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
```

---

## Button Component

**File:** `components/ui/button.tsx`

### Interface (lines 10-18)

```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}
```

### Variants

**Primary** (default)
```typescript
<Button title="Save" onPress={handleSave} />
```
- Theme color background
- White text
- Used for primary actions

**Secondary**
```typescript
<Button title="Cancel" onPress={handleCancel} variant="secondary" />
```
- Gray background
- Primary text color
- Used for alternative actions

**Outline**
```typescript
<Button title="Details" onPress={showDetails} variant="outline" />
```
- Transparent background
- Border with theme color
- Primary text color
- Used for tertiary actions

**Danger**
```typescript
<Button title="Delete" onPress={handleDelete} variant="danger" />
```
- Red background
- White text
- Used for destructive actions

### Sizes

**Small:** Compact padding
**Medium:** Default size
**Large:** More prominent

### Loading State (lines 79-85)

```typescript
{loading ? (
  <ActivityIndicator color={variant === 'outline' ? colors.text : '#ffffff'} />
) : (
  <Text style={getTextStyle()}>{title}</Text>
)}
```

**Features:**
- Shows native spinner
- Disables button
- Color matches variant

---

## Card Component

**File:** `components/ui/card.tsx`

### Basic Usage

```typescript
<Card>
  <Text>Card content</Text>
</Card>
```

### With Custom Style

```typescript
<Card style={{ marginBottom: Spacing.md }}>
  <Text>Styled card</Text>
</Card>
```

### Features

- Rounded corners
- Shadow/elevation
- Background color from theme
- Border (subtle)
- Padding included

---

## TextInput Component

**File:** `components/ui/text-input.tsx`

### Interface

```typescript
interface TextInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  multiline?: boolean;
  style?: ViewStyle;
}
```

### Usage

```typescript
<TextInput
  label="Amount"
  value={amount}
  onChangeText={setAmount}
  keyboardType="decimal-pad"
  placeholder="0.00"
  error={errors.amount}
/>
```

### Features

- Label above input
- Error message below (red)
- Theme-aware colors
- Custom keyboard types
- Secure entry for passwords
- Multiline support

### Error Display

```typescript
{error && (
  <Text style={[styles.errorText, { color: colors.error }]}>
    {error}
  </Text>
)}
```

---

## Picker Component

**File:** `components/ui/picker.tsx`

### Interface

```typescript
interface PickerProps {
  label: string;
  value: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  error?: string;
  style?: ViewStyle;
}
```

### Usage

```typescript
<Picker
  label="Category"
  value={category}
  options={CATEGORIES}
  onSelect={setCategory}
  error={errors.category}
/>
```

### Features

- Platform-specific UI
- Label and error support
- Theme-aware styling
- Readonly options array
- Type-safe selection

### Platform Differences

**iOS:**
- Modal picker with done button
- Wheel selector

**Android:**
- Dropdown menu
- Native picker component

---

## FAB (Floating Action Button)

**File:** `components/ui/fab.tsx`

### Usage

```typescript
<FAB onPress={() => router.push('/add-expense')} />
```

### Features

- Fixed bottom-right position
- Circular button
- Plus icon
- Shadow/elevation
- Theme color
- Consistent across all screens

### Positioning

```typescript
position: 'absolute',
bottom: Spacing.lg,
right: Spacing.lg,
```

---

## IconSymbol Component

**File:** `components/ui/icon-symbol.tsx`

### Usage

```typescript
<IconSymbol name="plus" size={24} color={colors.text} />
```

### Features

- SF Symbols on iOS
- Material Icons fallback on Android
- Consistent icon library
- Size and color props
- Weight options (light, regular, bold)

### Icon Mapping (lines 16-41)

```typescript
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chart.bar.fill': 'bar-chart',
  'list.bullet': 'list',
  'chart.pie.fill': 'pie-chart',
  // ... more mappings
} as IconMapping;
```

---

## Skeleton Component

**File:** `components/ui/skeleton.tsx`

### Usage

```typescript
<Skeleton width={200} height={20} />
<Skeleton width="100%" height={40} style={{ marginTop: 10 }} />
```

### Features

- Animated shimmer effect
- Customizable dimensions
- Rounded corners
- Theme-aware background
- Shows while loading data

### Animation

```typescript
const opacity = animatedValue.interpolate({
  inputRange: [0, 0.5, 1],
  outputRange: [0.3, 0.7, 0.3],
});
```

**Effect:** Pulsing animation from 30% to 70% opacity

---

## Dashboard-Specific Components

### SummaryCard

**File:** `components/dashboard/summary-card.tsx`

```typescript
interface SummaryCardProps {
  title: string;
  amount: number;
  count: number;
}

<SummaryCard
  title="Today"
  amount={450.50}
  count={3}
/>
```

**Displays:**
- Period label (Today, This Week, etc.)
- Amount in large text
- Transaction count
- Color-coded background

### TrendCard

**File:** `components/dashboard/trend-card.tsx`

```typescript
interface TrendCardProps {
  title: string;
  trend: TrendData;
}

<TrendCard
  title="Week"
  trend={{
    current: 2500,
    previous: 2000,
    percentage: 25,
    isIncrease: true,
  }}
/>
```

**Displays:**
- Period label
- Current vs previous amounts
- Percentage change
- Up/down arrow
- Green (down) or red (up) indicator

### TopCategories

**File:** `components/dashboard/top-categories.tsx`

```typescript
interface TopCategoriesProps {
  categories: CategorySummary[];
}

<TopCategories
  categories={[
    { category: 'Food', amount: 1500, count: 10, percentage: 30 },
    { category: 'Transport', amount: 800, count: 5, percentage: 16 },
    // ...
  ]}
/>
```

**Displays:**
- Horizontal progress bars
- Category names
- Amounts and percentages
- Color-coded bars

---

## Filter Components

### FilterChips

**File:** `components/filters/filter-chips.tsx`

### Usage

```typescript
<FilterChips />
```

**Features:**
- Displays active filters as chips
- Each chip has X button to remove
- Scrollable horizontally
- Auto-updates when filters change

### FilterBottomSheet

**File:** `components/filters/filter-bottom-sheet.tsx`

### Interface

```typescript
interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}
```

### Usage

```typescript
<FilterBottomSheet
  visible={showFilters}
  onClose={() => setShowFilters(false)}
/>
```

**Features:**
- Modal bottom sheet
- Time period selection (radio buttons)
- Category selection (checkboxes)
- Payment method selection (checkboxes)
- Custom date range picker
- Apply and Clear All buttons
- Connects to filter store

---

## Component Composition Pattern

### Example: ExpenseCard

```typescript
<TouchableOpacity onPress={handlePress}>
  <Card>
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={[Typography.callout, { color: colors.text }]}>
          {expense.note}
        </Text>
        <Text style={[Typography.caption1, { color: colors.textSecondary }]}>
          {expense.category}
        </Text>
      </View>
      <Text style={[Typography.headline, { color: colors.error }]}>
        -₹{expense.amount.toFixed(2)}
      </Text>
    </View>
  </Card>
</TouchableOpacity>
```

**Pattern:**
1. Touchable wrapper for interaction
2. Card for consistent styling
3. Typography for text hierarchy
4. Theme colors for consistency

---

## Responsive Design

### Screen Width Adaptation

```typescript
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

<View style={{ width: screenWidth - Spacing.md * 2 }}>
```

### Flexbox Layouts

```typescript
<View style={{ flexDirection: 'row', gap: Spacing.md }}>
  <View style={{ flex: 1 }}>...</View>
  <View style={{ flex: 1 }}>...</View>
</View>
```

---

## Accessibility

### Touch Targets

All touchable components meet 44x44 minimum:

```typescript
<TouchableOpacity
  style={{
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  }}
>
```

### Color Contrast

- Text meets WCAG AA standard
- Error messages in high-contrast red
- Disabled states clear but visible

### Loading States

- Buttons show spinners
- Lists show skeletons
- Clear feedback during operations

---

## Best Practices

1. **Use theme colors** - Never hardcode colors
2. **Use typography scale** - Consistent text sizing
3. **Use spacing tokens** - Consistent margins/padding
4. **Compose components** - Build complex from simple
5. **Props interfaces** - Type-safe component usage
6. **Default props** - Sensible defaults where applicable
7. **Error states** - Visual feedback for problems
8. **Loading states** - Indicate async operations

---

## Testing Components

### Manual Testing

```typescript
// Test all variants
<Button title="Primary" variant="primary" />
<Button title="Secondary" variant="secondary" />
<Button title="Outline" variant="outline" />
<Button title="Danger" variant="danger" />

// Test all sizes
<Button title="Small" size="small" />
<Button title="Medium" size="medium" />
<Button title="Large" size="large" />

// Test states
<Button title="Disabled" disabled />
<Button title="Loading" loading />
```

### Visual Regression

- Test in light mode
- Test in dark mode
- Test on different screen sizes
- Test with long text
- Test with edge case values
