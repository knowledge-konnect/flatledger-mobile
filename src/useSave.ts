import { useState } from 'react';
import { ApiError } from '@/api/client';
import { text } from '@/en';

export type Saving = { busy: boolean; problem: string; planEnded?: boolean };

// Runs one save at a time and keeps the message to show when it fails
export function useSave() {
  const [saving, setSaving] = useState<Saving>({ busy: false, problem: '' });
  const clear = () => setSaving({ busy: false, problem: '' });

  async function run<T>(work: () => Promise<T>, after: (result: T) => void, problem = text.saveFailed, handled?: (error: unknown) => boolean) {
    if (saving.busy) return;
    setSaving({ busy: true, problem: '' });
    try {
      after(await work());
    } catch (error) {
      // The API's own words say best what is wrong
      const refused = error instanceof ApiError ? error : undefined;
      setSaving({ busy: false, problem: handled?.(error) ? '' : refused?.message || problem, planEnded: refused?.code === 'PLAN_ENDED' });
    }
  }

  return { ...saving, run, clear };
}
