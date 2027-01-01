import { useEffect, useState } from 'react';
import { onWaiting } from '@/api/client';

// True while the server is slow to answer
export function useWaiting() {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => onWaiting(setWaiting), []);
  return waiting;
}
