import { listTasks, updateTaskStatus } from '@/services/taskService';
import type { Task, TaskStatus } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listTasks();
      setTasks(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listTasks();
        if (active) setTasks(data);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Failed to load tasks.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const setStatus = useCallback(async (id: string, status: TaskStatus) => {
    setError(null);
    try {
      const next = await updateTaskStatus(id, status);
      setTasks(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update task.');
      throw e;
    }
  }, []);

  return { tasks, loading, error, refresh, setStatus };
}
