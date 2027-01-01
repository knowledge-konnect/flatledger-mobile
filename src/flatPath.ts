import type { Href } from 'expo-router';
import { canEdit } from '@/api/client';
import type { MonthFlat } from '@/api/maintenance';
import { today } from '@/dates';

// What a flat in a list of payments opens: its receipt, or a new payment when it still has to pay
export function flatPath({ id, state, receipt }: Pick<MonthFlat, 'id' | 'state' | 'receipt'>, month: string): Href {
  if (state === 'paid') return receipt ? `/receipt/${receipt}` : `/flat/${id}`;
  return canEdit() ? `/pay/${id}?month=${month < today().slice(0, 7) ? month : ''}` : `/flat/${id}`;
}
