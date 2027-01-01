import { api } from '@/api/client';
import { getSociety } from '@/api/society';

export type Start = { day: string; money: number; oldDues: number; advance: number };

// The day and the money saved at setup. Of the flats' balances, the API gives only what is left of them.
export async function getStart(): Promise<Start> {
  const [{ firstDay }, { isApplied, transactionDate }] = await Promise.all([getSociety(), api<{ isApplied: boolean; transactionDate?: string }>('/opening-balance/status')]);
  if (!isApplied) return { day: firstDay, money: 0, oldDues: 0, advance: 0 };
  const saved = await api<{ societyOpeningAmount: number; totalMemberDues: number; totalMemberAdvance: number }>('/opening-balance/summary');
  return { day: transactionDate?.slice(0, 10) ?? firstDay, money: saved.societyOpeningAmount, oldDues: saved.totalMemberDues, advance: Math.abs(saved.totalMemberAdvance) };
}
