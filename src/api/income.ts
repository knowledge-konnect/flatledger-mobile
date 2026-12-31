import { api } from '@/api/client';
import { postPayment } from '@/api/payments';
import { getSociety } from '@/api/society';
import { monthsAround } from '@/dates';

export const incomeTypes = ['parking_income', 'lift_usage_charges', 'bank_interest', 'other_income'] as const;
export type IncomeType = (typeof incomeTypes)[number];

export type NewIncome = { flat?: string; type: IncomeType; amount: number; date: string; method: string };

export type MonthIncome = {
  month: string;
  earlier?: string;
  later?: string;
  total: number;
  income: { id: string; flatNumber: string; type: IncomeType; date: string; amount: number }[]; // newest first
};

type ApiIncome = { receiptId?: string; publicId: string; flatNumber?: string; category?: string; paymentDate: string; amount: number; isReversed?: boolean };

export async function getIncome(asked?: string): Promise<MonthIncome> {
  const { firstDay } = await getSociety();
  const at = monthsAround(asked, firstDay);
  const { payments } = await api<{ payments: ApiIncome[] }>(`/income-payments?period=${at.month}&pageSize=200`);
  const income = payments
    .filter((row) => row.category && row.category !== 'maintenance' && !row.isReversed)
    .map((row) => ({ id: row.receiptId ?? row.publicId, flatNumber: row.flatNumber ?? '', type: row.category as IncomeType, date: row.paymentDate.slice(0, 10), amount: row.amount }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return { ...at, total: income.reduce((sum, one) => sum + one.amount, 0), income };
}

export const saveIncome = ({ flat, type, amount, date, method }: NewIncome, key: string, allowDuplicate: boolean) =>
  postPayment({ flatPublicId: flat, amount, paymentDate: date, paymentModeCode: method, category: type }, key, allowDuplicate);
