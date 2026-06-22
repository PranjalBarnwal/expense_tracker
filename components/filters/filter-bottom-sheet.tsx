import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CATEGORIES, PAYMENT_METHODS } from '@/lib/database/schema';
import { TimeFilter, useFilterStore } from '@/lib/store/filter-store';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import React, { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
  { value: 'custom', label: 'Custom Range' },
];

export const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({ visible, onClose }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  
  const {
    timeFilter,
    startDate,
    endDate,
    categories,
    paymentMethods,
    setTimeFilter,
    setCustomDateRange,
    toggleCategory,
    togglePaymentMethod,
    clearFilters,
  } = useFilterStore();

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate ? new Date(startDate) : new Date());
  const [tempEndDate, setTempEndDate] = useState(endDate ? new Date(endDate) : new Date());

  const handleApplyCustomRange = () => {
    setCustomDateRange(tempStartDate.toISOString(), tempEndDate.toISOString());
  };

  const handleClearAndClose = () => {
    clearFilters();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
            <Text style={[Typography.headline, { color: colors.text }]}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <IconSymbol name="xmark" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Time Filter */}
            <View style={styles.section}>
              <Text style={[Typography.subheadline, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>
                Time Period
              </Text>
              <View style={styles.chipContainer}>
                {TIME_FILTERS.map((filter) => (
                  <TouchableOpacity
                    key={filter.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: timeFilter === filter.value ? colors.tint : colors.backgroundSecondary,
                        borderColor: timeFilter === filter.value ? colors.tint : colors.cardBorder,
                      },
                    ]}
                    onPress={() => setTimeFilter(filter.value)}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        Typography.subheadline,
                        { color: timeFilter === filter.value ? '#ffffff' : colors.text },
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Custom Date Range */}
              {timeFilter === 'custom' && (
                <View style={styles.dateRange}>
                  <View style={styles.dateRow}>
                    <Text style={[Typography.caption1, { color: colors.textSecondary }]}>Start Date</Text>
                    <TouchableOpacity
                      style={[styles.dateButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.cardBorder }]}
                      onPress={() => setShowStartPicker(true)}
                    >
                      <Text style={[Typography.subheadline, { color: colors.text }]}>
                        {dayjs(tempStartDate).format('MMM D, YYYY')}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.dateRow}>
                    <Text style={[Typography.caption1, { color: colors.textSecondary }]}>End Date</Text>
                    <TouchableOpacity
                      style={[styles.dateButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.cardBorder }]}
                      onPress={() => setShowEndPicker(true)}
                    >
                      <Text style={[Typography.subheadline, { color: colors.text }]}>
                        {dayjs(tempEndDate).format('MMM D, YYYY')}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Button title="Apply Date Range" onPress={handleApplyCustomRange} size="small" />
                </View>
              )}
            </View>

            {/* Categories */}
            <View style={styles.section}>
              <Text style={[Typography.subheadline, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>
                Categories
              </Text>
              <View style={styles.chipContainer}>
                {CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: categories.includes(category) ? colors.tint : colors.backgroundSecondary,
                        borderColor: categories.includes(category) ? colors.tint : colors.cardBorder,
                      },
                    ]}
                    onPress={() => toggleCategory(category)}
                  >
                    <Text
                      style={[
                        Typography.caption1,
                        { color: categories.includes(category) ? '#ffffff' : colors.text },
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Payment Methods */}
            <View style={styles.section}>
              <Text style={[Typography.subheadline, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>
                Payment Methods
              </Text>
              <View style={styles.chipContainer}>
                {PAYMENT_METHODS.map((method) => (
                  <TouchableOpacity
                    key={method}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: paymentMethods.includes(method) ? colors.tint : colors.backgroundSecondary,
                        borderColor: paymentMethods.includes(method) ? colors.tint : colors.cardBorder,
                      },
                    ]}
                    onPress={() => togglePaymentMethod(method)}
                  >
                    <Text
                      style={[
                        Typography.subheadline,
                        { color: paymentMethods.includes(method) ? '#ffffff' : colors.text },
                      ]}
                    >
                      {method}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: colors.cardBorder }]}>
            <Button title="Clear All" onPress={handleClearAndClose} variant="outline" style={{ flex: 1 }} />
            <Button title="Apply" onPress={onClose} style={{ flex: 1, marginLeft: Spacing.md }} />
          </View>

          {/* Date Pickers */}
          {showStartPicker && (
            <DateTimePicker
              value={tempStartDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => {
                setShowStartPicker(Platform.OS === 'ios');
                if (date) setTempStartDate(date);
              }}
            />
          )}
          {showEndPicker && (
            <DateTimePicker
              value={tempEndDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => {
                setShowEndPicker(Platform.OS === 'ios');
                if (date) setTempEndDate(date);
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  content: {
    maxHeight: '70%',
  },
  section: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  dateRange: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  dateRow: {
    gap: Spacing.xs,
  },
  dateButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: Spacing.lg,
    borderTopWidth: 1,
  },
});
