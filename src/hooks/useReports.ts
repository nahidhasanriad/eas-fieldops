import { createReport, listReports } from '@/services/reportService';
import type { IncidentReport } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export type NewReportInput = Omit<IncidentReport, 'id' | 'createdAt'>;

export function useReports() {
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listReports();
      setReports(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load reports.');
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
        const data = await listReports();
        if (active) setReports(data);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Failed to load reports.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const addReport = useCallback(async (input: NewReportInput) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await createReport(input);
      setReports((prev) => [created, ...prev]);
      return created;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to submit report.';
      setError(message);
      throw e;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { reports, loading, error, submitting, refresh, addReport };
}
