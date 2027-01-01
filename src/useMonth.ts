import { router, useLocalSearchParams } from 'expo-router';
import { today } from '@/dates';

// The month a page shows, from its address. Empty for this month.
export function useMonth() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const setMonth = (value?: string) => router.setParams({ month: value });
  return [month && month < today().slice(0, 7) ? month : undefined, setMonth] as const;
}
