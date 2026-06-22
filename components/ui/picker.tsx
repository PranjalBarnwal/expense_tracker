import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PickerProps {
  label: string;
  value: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  error?: string;
}

export const Picker: React.FC<PickerProps> = ({ label, value, options, onSelect, error }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const [visible, setVisible] = React.useState(false);

  const handleSelect = (option: string) => {
    onSelect(option);
    setVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }, Typography.subheadline]}>
        {label}
      </Text>
      <TouchableOpacity
        style={[
          styles.input,
          {
            backgroundColor: colors.backgroundSecondary,
            borderColor: error ? colors.error : colors.cardBorder,
          },
        ]}
        onPress={() => setVisible(true)}
      >
        <Text style={[Typography.body, { color: value ? colors.text : colors.textSecondary }]}>
          {value || `Select ${label}`}
        </Text>
      </TouchableOpacity>
      {error && (
        <Text style={[styles.error, { color: colors.error }, Typography.caption1]}>{error}</Text>
      )}

      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[Typography.headline, { color: colors.text }]}>Select {label}</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={[Typography.callout, { color: colors.tint }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.optionsList}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.option,
                    { borderBottomColor: colors.cardBorder },
                    value === option && { backgroundColor: colors.backgroundSecondary },
                  ]}
                  onPress={() => handleSelect(option)}
                >
                  <Text
                    style={[
                      Typography.body,
                      { color: value === option ? colors.tint : colors.text },
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  input: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  error: {
    marginTop: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionsList: {
    padding: Spacing.md,
  },
  option: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderRadius: BorderRadius.sm,
  },
});
