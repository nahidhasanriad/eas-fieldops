import { useAppTheme } from '@/hooks/useAppTheme';
import type { Task, TaskStatus } from '@/types';
import { formatDate, isOverdue, statusLabel } from '@/utils/helpers';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { PriorityBadge } from './PriorityBadge';
import { StatusPill } from './StatusPill';

type Props = {
  task: Task;
  onPress: () => void;
  onStatusChange: (status: TaskStatus) => void;
};

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  pending: 'in_progress',
  in_progress: 'completed',
  completed: 'pending',
};

export function TaskItem({ task, onPress, onStatusChange }: Props) {
  const { theme } = useAppTheme();
  const overdue = isOverdue(task);
  const next = NEXT_STATUS[task.status];

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open task ${task.title}`}>
      <Card style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.titleWrap}>
            <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={2}>
              {task.title}
            </Text>
            <Text style={[styles.location, { color: theme.colors.textMuted }]} numberOfLines={1}>
              {task.location}
            </Text>
          </View>
          <PriorityBadge priority={task.priority} />
        </View>

        <Text style={[styles.description, { color: theme.colors.textMuted }]} numberOfLines={2}>
          {task.description}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={overdue ? theme.colors.danger : theme.colors.iconMuted}
            />
            <Text
              style={[
                styles.metaText,
                { color: overdue ? theme.colors.danger : theme.colors.textMuted },
              ]}
            >
              {formatDate(task.dueDate)}
              {overdue ? ' · Overdue' : ''}
            </Text>
          </View>
          <StatusPill status={task.status} />
        </View>

        <View style={[styles.footer, { borderTopColor: theme.colors.borderSubtle }]}>
          <Text style={[styles.nextLabel, { color: theme.colors.textMuted }]}>
            Next: {statusLabel(next)}
          </Text>
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onStatusChange(next);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Mark ${task.title} as ${statusLabel(next)}`}
            style={[styles.actionBtn, { backgroundColor: theme.colors.primarySoft }]}
          >
            <Text style={[styles.actionText, { color: theme.colors.primary }]}>Update status</Text>
            <Ionicons name="arrow-forward" size={14} color={theme.colors.primary} />
          </Pressable>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  titleWrap: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  location: { fontSize: 13, marginTop: 4 },
  description: { fontSize: 14, lineHeight: 20, marginTop: 10 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 12,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  metaText: { fontSize: 13, fontWeight: '500' },
  footer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  nextLabel: { fontSize: 12, flex: 1 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionText: { fontSize: 13, fontWeight: '700' },
});
