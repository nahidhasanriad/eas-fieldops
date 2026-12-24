import { STORAGE_KEYS } from '@/constants/config';
import { seedReports } from '@/data/mockData';
import { getStoredItem, setStoredItem } from '@/services/storage';
import type { IncidentReport } from '@/types';

async function ensureSeeded(): Promise<void> {
  const existing = await getStoredItem<IncidentReport[]>(STORAGE_KEYS.reports);
  if (!existing) {
    await setStoredItem<IncidentReport[]>(STORAGE_KEYS.reports, seedReports);
  }
}

export async function listReports(): Promise<IncidentReport[]> {
  await ensureSeeded();
  const reports = await getStoredItem<IncidentReport[]>(STORAGE_KEYS.reports);
  return (reports ?? []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function createReport(
  report: Omit<IncidentReport, 'id' | 'createdAt'>,
): Promise<IncidentReport> {
  const reports = await listReports();
  const next: IncidentReport = {
    ...report,
    id: `inc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [next, ...reports];
  await setStoredItem<IncidentReport[]>(STORAGE_KEYS.reports, updated);
  return next;
}

export async function resetReports(): Promise<IncidentReport[]> {
  await setStoredItem<IncidentReport[]>(STORAGE_KEYS.reports, seedReports);
  return seedReports;
}
