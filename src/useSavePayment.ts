import { router } from 'expo-router';
import { useState } from 'react';
import { ApiError } from '@/api/client';
import { text } from '@/en';
import { useSave } from '@/useSave';

const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// month is the one being filled in
export const openReceipt = (month = '') => (receipt: string) => router.replace(`/receipt/${receipt}?saved=yes&month=${month}`);

// Saves once, even when it is sent again. question is set when the API thinks it is already saved.
export function useSavePayment<T>(save: (key: string, allowDuplicate: boolean) => Promise<T>, after: (saved: T) => void) {
  const saving = useSave();
  const [key, setKey] = useState(newKey);
  const [question, setQuestion] = useState('');

  const send = (allowDuplicate = false) => {
    setQuestion('');
    saving.run(
      () => save(key, allowDuplicate),
      (saved) => {
        setKey(newKey()); // for the next one, when this page stays open
        after(saved);
      },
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
