import type { Task, TaskStatus } from '@/types';

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${rand}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startOfDay.getTime() - startOfToday.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) return `${Math.abs(diffDays)}d overdue`;
  return `In ${diffDays}d`;
}

export function isOverdue(task: Task): boolean {
  if (task.status === 'completed') return false;
  const due = new Date(task.dueDate).getTime();
  if (Number.isNaN(due)) return false;
  return due < Date.now();
}

export function getTaskStats(tasks: Task[]): {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  completionRate: number;
} {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pending, inProgress, completionRate };
}

export function filterTasksByStatus(tasks: Task[], status: 'all' | TaskStatus): Task[] {
  if (status === 'all') return tasks;
  return tasks.filter((t) => t.status === status);
}

export function sortTasksByDueDate(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    // incomplete first, then by due date asc
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
}

export function statusLabel(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
  };
  return labels[status];
}

export function priorityLabel(priority: Task['priority']): string {
  const labels: Record<Task['priority'], string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };
  return labels[priority];
}

export function severityLabel(severity: 'low' | 'medium' | 'high' | 'critical'): string {
  const labels = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' } as const;
  return labels[severity];
}

export function categoryLabel(
  category: 'safety' | 'equipment' | 'environment' | 'security' | 'other',
): string {
  const labels = {
    safety: 'Safety',
    equipment: 'Equipment',
    environment: 'Environment',
    security: 'Security',
    other: 'Other',
  } as const;
  return labels[category];
}
