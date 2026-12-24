import { useEffect, useRef, useState } from 'react';
import * as Updates from 'expo-updates';

export type OtaStatus =
  | 'idle'
  | 'disabled'
  | 'checking'
  | 'available'
  | 'downloading'
  | 'downloaded'
  | 'up_to_date'
  | 'error';

export type OtaState = {
  status: OtaStatus;
  message: string | null;
  isEnabled: boolean;
  channel: string | null;
  runtimeVersion: string | null;
  updateId: string | null;
  isEmbeddedLaunch: boolean;
};

/**
 * Checks for OTA updates on app start (EAS Update / expo-updates).
 * - If a compatible update is available, downloads it.
 * - The downloaded update is applied on the next app launch (safe default),
 *   avoiding an unexpected mid-session reload.
 * - Failures are captured as non-fatal state so the app remains usable offline.
 */
export function useOtaUpdates(): OtaState {
  const [state, setState] = useState<OtaState>({
    status: 'idle',
    message: null,
    isEnabled: Updates.isEnabled,
    channel: Updates.channel ?? null,
    runtimeVersion: Updates.runtimeVersion ?? null,
    updateId: Updates.updateId ?? null,
    isEmbeddedLaunch: Updates.isEmbeddedLaunch,
  });
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    let cancelled = false;
    const setSafe = (patch: Partial<OtaState>) => {
      if (!cancelled) setState((prev) => ({ ...prev, ...patch }));
    };

    const run = async () => {
      if (!Updates.isEnabled) {
        setSafe({
          status: 'disabled',
          message: 'OTA updates are disabled in this build (development/unconfigured).',
        });
        return;
      }

      // In development mode, check/fetch APIs are not available.
      if (__DEV__) {
        setSafe({
          status: 'disabled',
          message: 'OTA update checks are skipped in development mode.',
        });
        return;
      }

      setSafe({ status: 'checking', message: 'Checking for updates...' });
      try {
        const result = await Updates.checkForUpdateAsync();
        if (!result.isAvailable) {
          setSafe({ status: 'up_to_date', message: 'App is up to date.' });
          return;
        }

        setSafe({ status: 'downloading', message: 'Downloading update...' });
        const fetched = await Updates.fetchUpdateAsync();
        if (fetched.isNew) {
          setSafe({
            status: 'downloaded',
            message: 'Update downloaded. It will be applied next time you open the app.',
          });
        } else {
          // Compatible update was reported but no new bundle was fetched.
          setSafe({ status: 'up_to_date', message: 'App is up to date.' });
        }
      } catch (error) {
        // Non-fatal: keep app usable (including offline).
        const message =
          error instanceof Error ? error.message : 'Unable to check for updates right now.';
        console.warn('[ota] Update check failed:', message);
        setSafe({ status: 'error', message: `Update check skipped: ${message}` });
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
