import { router } from 'expo-router';
import { useState } from 'react';
import { ApiError } from '@/api/client';
import { text } from '@/en';
import { useSave } from '@/useSave';

// Saves one payment and opens its receipt. month is the one being filled in. question is set when the API thinks it is already saved.
export function useSavePayment(save: (key: string, allowDuplicate: boolean) => Promise<string>, month = '') {
  const saving = useSave();
  const [key] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [question, setQuestion] = useState('');

  const send = (allowDuplicate = false) => {
    setQuestion('');
    saving.run(
      () => save(key, allowDuplicate),
      (receipt) => router.replace(`/receipt/${receipt}?saved=yes&month=${month}`),
      text.saveFailed,
      (error) => {
        if (!(error instanceof ApiError) || error.code !== 'POSSIBLE_DUPLICATE') return false;
        setQuestion(error.message);
        return true;
      },
    );
  };
  return { saving, send, question, clear: () => setQuestion('') };
}
