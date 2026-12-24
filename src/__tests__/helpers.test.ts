import { filterTasksByStatus, formatRelativeDay, getTaskStats, isOverdue, sortTasksByDueDate } from '@/utils/helpers';
import type { Task } from '@/types';

const baseTask: Task = {
  id: 't1',
  title: 'Test task',
  description: 'Desc',
  priority: 'medium',
  dueDate: new Date('2026-12-24T09:00:00.000Z').toISOString(),
  status: 'pending',
  location: 'Site A',
  assignedTo: 'Alex',
  createdAt: '2026-12-20T09:00:00.000Z',
  updatedAt: '2026-12-20T09:00:00.000Z',
};

describe('getTaskStats', () => {
  it('computes totals and completion rate', () => {
    const tasks: Task[] = [
      { ...baseTask, id: '1', status: 'completed' },
      { ...baseTask, id: '2', status: 'pending' },
      { ...baseTask, id: '3', status: 'in_progress' },
      { ...baseTask, id: '4', status: 'completed' },
    ];
    expect(getTaskStats(tasks)).toEqual({
      total: 4,
      completed: 2,
      pending: 1,
      inProgress: 1,
      completionRate: 50,
    });
  });

  it('returns zeros for empty input', () => {
    expect(getTaskStats([])).toEqual({
      total: 0,
      completed: 0,
      pending: 0,
      inProgress: 0,
      completionRate: 0,
    });
  });
});

describe('filterTasksByStatus', () => {
  const tasks: Task[] = [
    { ...baseTask, id: '1', status: 'pending' },
    { ...baseTask, id: '2', status: 'completed' },
  ];

  it('returns all tasks for all filter', () => {
    expect(filterTasksByStatus(tasks, 'all')).toHaveLength(2);
  });

  it('filters by status', () => {
    expect(filterTasksByStatus(tasks, 'completed').map((t) => t.id)).toEqual(['2']);
  });
});

describe('sortTasksByDueDate', () => {
  it('puts incomplete tasks before completed and sorts by due date', () => {
    const tasks: Task[] = [
      { ...baseTask, id: 'done', status: 'completed', dueDate: '2026-12-01T00:00:00.000Z' },
      { ...baseTask, id: 'later', status: 'pending', dueDate: '2026-12-30T00:00:00.000Z' },
      { ...baseTask, id: 'soon', status: 'in_progress', dueDate: '2026-12-25T00:00:00.000Z' },
    ];
    expect(sortTasksByDueDate(tasks).map((t) => t.id)).toEqual(['soon', 'later', 'done']);
  });
});

describe('isOverdue', () => {
  it('returns true for past-due incomplete task', () => {
    expect(isOverdue({ ...baseTask, dueDate: '2000-01-01T00:00:00.000Z', status: 'pending' })).toBe(true);
  });

  it('returns false for completed task even if past due', () => {
    expect(isOverdue({ ...baseTask, dueDate: '2000-01-01T00:00:00.000Z', status: 'completed' })).toBe(false);
  });
});

describe('formatRelativeDay', () => {
  it('returns Today for current date', () => {
    expect(formatRelativeDay(new Date().toISOString())).toBe('Today');
  });
});
