import { useAppTheme } from '@/hooks/useAppTheme';
import { priorityLabel } from '@/utils/helpers';
import type { TaskPriority } from '@/types';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { theme } = useAppTheme();
  const map = {
    low: { fg: theme.colors.textMuted, bg: theme.colors.surfaceAlt, border: theme.colors.border },
    medium: { fg: theme.colors.warning, bg: theme.colors.warningSoft, border: 'transparent' },
    high: { fg: theme.colors.danger, bg: theme.colors.dangerSoft, border: 'transparent' },
  } as const;
  const t = map[priority];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      <Text style={[styles.text, { color: t.fg }]}>{priorityLabel(priority)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.2, textTransform: 'uppercase' },
});
