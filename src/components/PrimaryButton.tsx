import { useAppTheme } from '@/hooks/useAppTheme';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: Props) {
  const { theme } = useAppTheme();
  const isDisabled = disabled || loading;

  const palette = {
    primary: {
      bg: theme.colors.primary,
      text: '#FFFFFF',
      border: theme.colors.primary,
    },
    secondary: {
      bg: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
    },
    danger: {
      bg: theme.colors.dangerSoft,
      text: theme.colors.danger,
      border: theme.colors.dangerSoft,
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border },
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  label: { fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.55 },
});
