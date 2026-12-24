import { STORAGE_KEYS } from '@/constants/config';
import { seedProfile } from '@/data/mockData';
import { getStoredItem, setStoredItem, removeStoredItem } from '@/services/storage';
import type { UserProfile } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const stored = await getStoredItem<UserProfile>(STORAGE_KEYS.profile);
      if (stored) {
        setProfile(stored);
      } else {
        await setStoredItem(STORAGE_KEYS.profile, seedProfile);
        setProfile(seedProfile);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load profile.');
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
        const stored = await getStoredItem<UserProfile>(STORAGE_KEYS.profile);
        if (!active) return;
        if (stored) {
          setProfile(stored);
        } else {
          await setStoredItem(STORAGE_KEYS.profile, seedProfile);
          if (active) setProfile(seedProfile);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Failed to load profile.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    // For a local-only demo, "logout" clears local profile/session marker.
    await removeStoredItem(STORAGE_KEYS.profile);
    setProfile(null);
  }, []);

  return { profile, loading, error, refresh, logout };
}
