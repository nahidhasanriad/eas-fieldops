import { useAppTheme } from '@/hooks/useAppTheme';
import { statusLabel } from '@/utils/helpers';
import type { TaskStatus } from '@/types';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function StatusPill({ status }: { status: TaskStatus }) {
  const { theme } = useAppTheme();
  const map = {
    pending: { fg: theme.colors.warning, bg: theme.colors.warningSoft },
    in_progress: { fg: theme.colors.primary, bg: theme.colors.primarySoft },
    completed: { fg: theme.colors.success, bg: theme.colors.successSoft },
  } as const;
  const t = map[status];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.text, { color: t.fg }]}>{statusLabel(status)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '600' },
});
