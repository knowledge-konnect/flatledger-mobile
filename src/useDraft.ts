import { useState } from 'react';
import { getSaved, save } from '@/saved';

// What is typed in a new form, kept on the phone until it is saved or thrown away.
// So a phone call, or Android closing the app, loses nothing. Without a name it is not kept.
export function useDraft<T>(name?: string) {
  const [changes, setChanges] = useState<Partial<T>>(() => (name && getSaved<Partial<T>>(name)) || {});
  const change = (values: Partial<T>) => {
    const next = { ...changes, ...values };
    setChanges(next);
    if (name) save(name, next);
  };
  const forget = () => name && save(name, undefined);
  return { changes, change, forget, changed: Object.keys(changes).length > 0 };
}
