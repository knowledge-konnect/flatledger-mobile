import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { society } from '@/api/client';
import { text } from '@/en';
import { getSaved, save } from '@/saved';
import { showToast } from '@/toast';
import { useWaiting } from '@/useWaiting';

let reload = () => {};

// Loads the open screen again, for example after Undo
export const reloadScreen = () => reload();

type Loaded<T> = { data: T; at: string };

// Loads data each time the screen opens, so totals are fresh after a payment.
// Pass a function from src/api, not an inline one.
// With a name, the last answer is kept on the phone and shown at once the next time; oldFrom says
// when it was loaded, until the new answer is here.
export function useLoad<T>(get: () => Promise<T>, name?: string) {
  const [loaded, setLoaded] = useState(() => (name ? getSaved<Loaded<T>>(name) : undefined));
  const [fresh, setFresh] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pulled, setPulled] = useState(false);
  const last = useRef(0); // only the last request counts, for example when the month is changed fast
  const shown = useRef(!!loaded);

  const load = useCallback(() => {
    const mine = ++last.current;
    setFailed(false);
    return get().then(
      (data) => {
        if (mine !== last.current) return;
        const answer = { data, at: new Date().toISOString() };
        shown.current = true;
        setLoaded(answer);
        setFresh(true);
        if (name && society()) save(name, answer);
      },
      () => {
        if (mine !== last.current) return;
        // Something is on the screen already, so keep it
        if (shown.current) showToast(text.notRefreshed);
        else setFailed(true);
      },
    );
  }, [get, name]);

  useFocusEffect(
    useCallback(() => {
      reload = load;
      load();
    }, [load]),
  );

  const waiting = useWaiting(); // the note says it then, so the circle goes away
  const pull = {
    refreshing: pulled && !waiting,
    onRefresh: () => {
      setPulled(true);
      load().finally(() => setPulled(false));
    },
  };
  return { data: loaded?.data, oldFrom: fresh ? undefined : loaded?.at, failed, load, pull };
}
