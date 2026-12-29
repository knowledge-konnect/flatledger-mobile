import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

let reload = () => {};

// Loads the open screen again, for example after Undo
export const reloadScreen = () => reload();

// Loads data each time the screen opens, so totals are fresh after a payment.
// Pass a function from src/api, not an inline one.
export function useLoad<T>(get: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    get().then(setData, () => setFailed(true));
  }, [get]);
  useFocusEffect(
    useCallback(() => {
      reload = load;
      load();
    }, [load]),
  );
  return { data, failed, load };
}
