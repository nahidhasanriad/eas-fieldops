import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { TaskItem } from '@/components/TaskItem';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useTasks } from '@/hooks/useTasks';
import type { TaskStatusFilter } from '@/types';
import { filterTasksByStatus, sortTasksByDueDate } from '@/utils/helpers';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const FILTERS: { key: TaskStatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export default function TasksScreen() {
  const { theme } = useAppTheme();
  const { tasks, loading, error, refresh, setStatus } = useTasks();
  const [filter, setFilter] = useState<TaskStatusFilter>('all');
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleTasks = useMemo(
    () => sortTasksByDueDate(filterTasksByStatus(tasks, filter)),
    [tasks, filter],
  );

  const handleStatusChange = async (id: string, status: 'pending' | 'in_progress' | 'completed') => {
    setActionError(null);
    try {
      await setStatus(id, status);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Could not update task status.');
    }
  };

  return (
    <ScreenContainer refreshing={loading} onRefresh={refresh}>
      <SectionHeader
        title="Assigned tasks"
        subtitle={`${tasks.length} total · ${visibleTasks.length} shown`}
      />

      <View style={styles.filters}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? '#FFFFFF' : theme.colors.textMuted },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <ErrorState message={error} onRetry={refresh} /> : null}
      {actionError ? <ErrorState message={actionError} /> : null}

      {loading && tasks.length === 0 ? (
        <LoadingState message="Loading tasks..." />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon="checkmark-done-circle-outline"
          title={filter === 'all' ? 'No tasks assigned' : `No ${FILTERS.find((f) => f.key === filter)?.label.toLowerCase()} tasks`}
          message={
            filter === 'all'
              ? 'When tasks are assigned to you, they will show up here.'
              : 'Try a different filter to see more tasks.'
          }
        />
      ) : (
        <View style={styles.list}>
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onPress={() => router.push({ pathname: '/tasks/[id]', params: { id: task.id } })}
              onStatusChange={(status) => void handleStatusChange(task.id, status)}
            />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: 8 },
});
