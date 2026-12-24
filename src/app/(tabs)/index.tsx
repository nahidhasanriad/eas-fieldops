import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { StatCard } from '@/components/StatCard';
import { StatusPill } from '@/components/StatusPill';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useTasks } from '@/hooks/useTasks';
import { formatRelativeDay, getTaskStats, sortTasksByDueDate } from '@/utils/helpers';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function DashboardScreen() {
  const { theme } = useAppTheme();
  const { tasks, loading, error, refresh } = useTasks();

  const stats = useMemo(() => getTaskStats(tasks), [tasks]);
  const recent = useMemo(() => sortTasksByDueDate(tasks).slice(0, 4), [tasks]);

  return (
    <ScreenContainer refreshing={loading} onRefresh={refresh}>
      <View style={styles.headerBlock}>
        <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>FIELD OPERATIONS</Text>
        <Text style={[styles.greeting, { color: theme.colors.text }]}>Welcome back, Nahid</Text>
        <Text style={[styles.subGreeting, { color: theme.colors.textMuted }]}>
          Here&apos;s what&apos;s happening across your operations today.
        </Text>
      </View>

      {error ? <ErrorState message={error} onRetry={refresh} /> : null}

      <View style={styles.statsRow}>
        <StatCard label="Total Tasks" value={stats.total} icon="layers-outline" tone="primary" />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon="checkmark-circle-outline"
          tone="success"
        />
        <StatCard label="Pending" value={stats.pending} icon="time-outline" tone="warning" />
      </View>

      <Card style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={[styles.progressTitle, { color: theme.colors.text }]}>Task completion</Text>
            <Text style={[styles.progressSubtitle, { color: theme.colors.textMuted }]}>
              {stats.completed} of {stats.total} tasks completed
            </Text>
          </View>
          <Text style={[styles.progressPercent, { color: theme.colors.primary }]}>
            {stats.completionRate}%
          </Text>
        </View>
        <View style={[styles.track, { backgroundColor: theme.colors.surfaceAlt }]}>
          <View
            style={[
              styles.fill,
              { backgroundColor: theme.colors.primary, width: `${stats.completionRate}%` },
            ]}
          />
        </View>
        <View style={styles.progressMeta}>
          <View style={styles.metaDot}>
            <View style={[styles.dot, { backgroundColor: theme.colors.warning }]} />
            <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
              {stats.pending} pending
            </Text>
          </View>
          <View style={styles.metaDot}>
            <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
            <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
              {stats.inProgress} in progress
            </Text>
          </View>
          <View style={styles.metaDot}>
            <View style={[styles.dot, { backgroundColor: theme.colors.success }]} />
            <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
              {stats.completed} done
            </Text>
          </View>
        </View>
      </Card>

      <SectionHeader
        title="Quick actions"
        subtitle="Common actions for your shift"
      />
      <View style={styles.actionsRow}>
        <QuickAction
          icon="add-circle-outline"
          label="New Report"
          onPress={() => router.push('/(tabs)/reports')}
          color={theme.colors.primary}
          bg={theme.colors.primarySoft}
          textColor={theme.colors.text}
        />
        <QuickAction
          icon="list-outline"
          label="View Tasks"
          onPress={() => router.push('/(tabs)/tasks')}
          color={theme.colors.success}
          bg={theme.colors.successSoft}
          textColor={theme.colors.text}
        />
        <QuickAction
          icon="person-outline"
          label="My Profile"
          onPress={() => router.push('/(tabs)/profile')}
          color={theme.colors.warning}
          bg={theme.colors.warningSoft}
          textColor={theme.colors.text}
        />
      </View>

      <SectionHeader
        title="Recent activity"
        subtitle="Your latest task updates"
        action={
          <Pressable onPress={() => router.push('/(tabs)/tasks')} accessibilityRole="button">
            <Text style={[styles.link, { color: theme.colors.primary }]}>See all</Text>
          </Pressable>
        }
      />

      {loading && tasks.length === 0 ? (
        <LoadingState message="Loading your dashboard..." />
      ) : recent.length === 0 ? (
        <Card>
          <EmptyState
            icon="clipboard-outline"
            title="No tasks yet"
            message="Assigned tasks will appear here once they are available."
          />
        </Card>
      ) : (
        <Card padded={false}>
          {recent.map((task, index) => (
            <Pressable
              key={task.id}
              onPress={() => router.push({ pathname: '/tasks/[id]', params: { id: task.id } })}
              style={[
                styles.activityRow,
                index < recent.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.borderSubtle,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Open ${task.title}`}
            >
              <View style={[styles.activityIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Ionicons
                  name={task.status === 'completed' ? 'checkmark-done-outline' : 'document-text-outline'}
                  size={18}
                  color={task.status === 'completed' ? theme.colors.success : theme.colors.primary}
                />
              </View>
              <View style={styles.activityBody}>
                <Text style={[styles.activityTitle, { color: theme.colors.text }]} numberOfLines={1}>
                  {task.title}
                </Text>
                <Text style={[styles.activityMeta, { color: theme.colors.textMuted }]}>
                  {formatRelativeDay(task.dueDate)} · {task.location}
                </Text>
              </View>
              <StatusPill status={task.status} />
            </Pressable>
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
  color,
  bg,
  textColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color: string;
  bg: string;
  textColor: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.actionCard, { backgroundColor: bg }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={24} color={color} />
      <Text style={[styles.actionLabel, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerBlock: { marginBottom: 20, marginTop: 4 },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.1, marginBottom: 8 },
  greeting: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  subGreeting: { fontSize: 15, lineHeight: 22, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  progressCard: { marginBottom: 24 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  progressTitle: { fontSize: 16, fontWeight: '700' },
  progressSubtitle: { fontSize: 13, marginTop: 4 },
  progressPercent: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  track: { height: 8, borderRadius: 999, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 999 },
  progressMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 14 },
  metaDot: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  metaText: { fontSize: 12, fontWeight: '500' },
  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  actionCard: {
    flex: 1,
    minHeight: 88,
    borderRadius: 14,
    padding: 14,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  actionLabel: { fontSize: 13, fontWeight: '700', marginTop: 12 },
  pressed: { opacity: 0.85 },
  link: { fontSize: 14, fontWeight: '600' },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: { flex: 1 },
  activityTitle: { fontSize: 14, fontWeight: '600' },
  activityMeta: { fontSize: 12, marginTop: 3 },
});
