import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StatusPill } from '@/components/StatusPill';
import { PriorityBadge } from '@/components/PriorityBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { getTaskById, updateTaskStatus } from '@/services/taskService';
import type { Task, TaskStatus } from '@/types';
import { formatDate, formatDateTime, isOverdue, statusLabel } from '@/utils/helpers';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const STATUS_OPTIONS: TaskStatus[] = ['pending', 'in_progress', 'completed'];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useAppTheme();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!id) {
      setError('Missing task ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getTaskById(id);
      setTask(data);
      if (!data) setError('Task not found.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load task.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!id) {
        setError('Missing task ID.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await getTaskById(id);
        if (!active) return;
        setTask(data);
        if (!data) setError('Task not found.');
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Failed to load task.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [id]);

  const handleStatusChange = async (status: TaskStatus) => {
    if (!task || status === task.status) return;
    setSaving(true);
    setError(null);
    try {
      await updateTaskStatus(task.id, status);
      setTask({ ...task, status, updatedAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  const overdue = task ? isOverdue(task) : false;

  return (
    <>
      <Stack.Screen options={{ title: task ? 'Task Details' : 'Task' }} />
      <ScreenContainer refreshing={loading} onRefresh={load}>
        {loading && !task ? <LoadingState message="Loading task..." /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}

        {!loading && !task && !error ? (
          <Card>
            <EmptyState
              icon="search-outline"
              title="Task not found"
              message="This task may have been removed or the link is invalid."
            />
          </Card>
        ) : null}

        {task ? (
          <View style={styles.content}>
            <Card>
              <View style={styles.topRow}>
                <PriorityBadge priority={task.priority} />
                <StatusPill status={task.status} />
              </View>
              <Text style={[styles.title, { color: theme.colors.text }]}>{task.title}</Text>
              <Text style={[styles.description, { color: theme.colors.textMuted }]}>
                {task.description}
              </Text>

              <View style={[styles.infoGrid, { borderTopColor: theme.colors.borderSubtle }]}>
                <InfoItem
                  icon="location-outline"
                  label="Location"
                  value={task.location}
                  color={theme.colors.iconMuted}
                  textColor={theme.colors.text}
                  labelColor={theme.colors.textMuted}
                />
                <InfoItem
                  icon="calendar-outline"
                  label="Due date"
                  value={`${formatDate(task.dueDate)}${overdue ? ' (Overdue)' : ''}`}
                  color={overdue ? theme.colors.danger : theme.colors.iconMuted}
                  textColor={overdue ? theme.colors.danger : theme.colors.text}
                  labelColor={theme.colors.textMuted}
                />
                <InfoItem
                  icon="person-outline"
                  label="Assigned to"
                  value={task.assignedTo}
                  color={theme.colors.iconMuted}
                  textColor={theme.colors.text}
                  labelColor={theme.colors.textMuted}
                />
                <InfoItem
                  icon="time-outline"
                  label="Last updated"
                  value={formatDateTime(task.updatedAt)}
                  color={theme.colors.iconMuted}
                  textColor={theme.colors.text}
                  labelColor={theme.colors.textMuted}
                />
              </View>
            </Card>

            <Card style={styles.statusCard}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Update status</Text>
              <Text style={[styles.sectionSubtitle, { color: theme.colors.textMuted }]}>
                Move this task forward as work progresses.
              </Text>
              <View style={styles.statusOptions}>
                {STATUS_OPTIONS.map((status) => {
                  const active = task.status === status;
                  return (
                    <Pressable
                      key={status}
                      onPress={() => void handleStatusChange(status)}
                      disabled={saving}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active, disabled: saving }}
                      style={[
                        styles.statusOption,
                        {
                          backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                          borderColor: active ? theme.colors.primary : theme.colors.border,
                        },
                      ]}
                    >
                      <View style={styles.statusOptionLeft}>
                        <View
                          style={[
                            styles.radioOuter,
                            { borderColor: active ? theme.colors.primary : theme.colors.border },
                          ]}
                        >
                          {active ? <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} /> : null}
                        </View>
                        <Text style={[styles.statusOptionText, { color: theme.colors.text }]}>
                          {statusLabel(status)}
                        </Text>
                      </View>
                      {active ? (
                        <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
              {saving ? (
                <Text style={[styles.savingText, { color: theme.colors.textMuted }]}>Saving...</Text>
              ) : null}
            </Card>

            <PrimaryButton
              label="Refresh task"
              variant="secondary"
              onPress={() => void load()}
              style={{ marginTop: 4 }}
            />
          </View>
        ) : null}
      </ScreenContainer>
    </>
  );
}

function InfoItem({
  icon,
  label,
  value,
  color,
  textColor,
  labelColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
  textColor: string;
  labelColor: string;
}) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoLabelRow}>
        <Ionicons name={icon} size={14} color={color} />
        <Text style={[styles.infoLabel, { color: labelColor }]}>{label}</Text>
      </View>
      <Text style={[styles.infoValue, { color: textColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  title: { fontSize: 24, fontWeight: '700', lineHeight: 30, marginTop: 14, letterSpacing: -0.3 },
  description: { fontSize: 15, lineHeight: 23, marginTop: 10 },
  infoGrid: { marginTop: 18, paddingTop: 16, borderTopWidth: 1, gap: 14 },
  infoItem: { gap: 4 },
  infoLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoLabel: { fontSize: 12, fontWeight: '500' },
  infoValue: { fontSize: 14, lineHeight: 20, paddingLeft: 20 },
  statusCard: {},
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  sectionSubtitle: { fontSize: 13, marginTop: 4, marginBottom: 14, lineHeight: 18 },
  statusOptions: { gap: 10 },
  statusOption: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 9, height: 9, borderRadius: 5 },
  statusOptionText: { fontSize: 15, fontWeight: '600' },
  savingText: { marginTop: 10, fontSize: 13 },
});
