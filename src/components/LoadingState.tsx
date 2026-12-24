import { useAppTheme } from '@/hooks/useAppTheme';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.container}>
      <ActivityIndicator size="small" color={theme.colors.primary} />
      <Text style={[styles.text, { color: theme.colors.textMuted }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 40, alignItems: 'center', justifyContent: 'center', gap: 12 },
  text: { fontSize: 14 },
});
