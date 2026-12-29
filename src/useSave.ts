import { useState } from 'react';
import { text } from '@/en';

export type Saving = { busy: boolean; problem: string };

// Runs one save at a time and keeps the message to show when it fails
export function useSave() {
  const [saving, setSaving] = useState<Saving>({ busy: false, problem: '' });

  async function run<T>(work: () => Promise<T>, after: (result: T) => void, problem = text.saveFailed) {
    if (saving.busy) return;
    setSaving({ busy: true, problem: '' });
    try {
      after(await work());
    } catch {
      setSaving({ busy: false, problem });
    }
  }

  return { ...saving, run };
}
