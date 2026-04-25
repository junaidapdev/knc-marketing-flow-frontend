import { useCallback, useEffect, useState } from 'react';
import { logger } from '../lib/logger';

/**
 * Tiny SSR-safe localStorage-backed state. Intentionally light — we only
 * use it for wizard draft persistence so users can resume if they close
 * the tab mid-flow.
 */
export function useLocalStorageState<T>(
  key: string,
  initial: T,
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initial;
      return JSON.parse(raw) as T;
    } catch (err) {
      logger.warn('localStorage read failed', key, err);
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      logger.warn('localStorage write failed', key, err);
    }
  }, [key, value]);

  const clear = useCallback((): void => {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      logger.warn('localStorage clear failed', key, err);
    }
  }, [key]);

  return [value, setValue, clear];
}
