import { api } from '@/api/client';
import type { IncomeType } from '@/api/income';
import { dayOf } from '@/dates';
import { text } from '@/en';

export type Deleted = { title: string; note: string; date: string; amount: number; out: boolean; type: string; on?: string; by: string };

type ApiDeleted = { direction: 'in' | 'out'; date: string; amount: number; flatNo?: string; category: string; categoryName?: string; notes?: string; deletedAt?: string; deletedByName?: string };

// The latest 100, newest first
export const getDeleted = async (): Promise<Deleted[]> =>
  (await api<ApiDeleted[]>('/reports/deleted-entries')).map(({ direction, date, amount, flatNo, category, categoryName, notes, deletedAt, deletedByName }) => {
    const kind = categoryName ?? text.kinds[category as IncomeType] ?? text.deletedEntries.maintenance;
    return {
      title: [flatNo && text.flat(flatNo), kind].filter(Boolean).join(', '),
      note: notes ?? '',
      date: date.slice(0, 10),
      amount,
      out: direction === 'out',
      type: category,
      on: deletedAt && dayOf(deletedAt),
      by: deletedByName ?? '',
    };
  });
