import { STORAGE_KEYS } from '@/constants/config';
import { seedTasks } from '@/data/mockData';
import { getStoredItem, setStoredItem } from '@/services/storage';
import type { Task, TaskStatus } from '@/types';

async function ensureSeeded(): Promise<void> {
  const seeded = await getStoredItem<boolean>(STORAGE_KEYS.seeded);
  if (!seeded) {
    const existing = await getStoredItem<Task[]>(STORAGE_KEYS.tasks);
    if (!existing) {
      await setStoredItem<Task[]>(STORAGE_KEYS.tasks, seedTasks);
    }
    await setStoredItem<boolean>(STORAGE_KEYS.seeded, true);
  }
}

export async function listTasks(): Promise<Task[]> {
  await ensureSeeded();
  const tasks = await getStoredItem<Task[]>(STORAGE_KEYS.tasks);
  return tasks ?? [];
}

export async function getTaskById(id: string): Promise<Task | null> {
  const tasks = await listTasks();
  return tasks.find((t) => t.id === id) ?? null;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task[]> {
  const tasks = await listTasks();
  const now = new Date().toISOString();
  const next = tasks.map((t) => (t.id === id ? { ...t, status, updatedAt: now } : t));
  await setStoredItem<Task[]>(STORAGE_KEYS.tasks, next);
  return next;
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await setStoredItem<Task[]>(STORAGE_KEYS.tasks, tasks);
}

export async function resetTasks(): Promise<Task[]> {
  await setStoredItem<Task[]>(STORAGE_KEYS.tasks, seedTasks);
  return seedTasks;
}
