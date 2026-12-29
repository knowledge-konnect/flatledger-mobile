import type { Method } from '@/api/payments';
import { sampleIncome, sampleSaveIncome } from '@/sample/society';

// The API saves other income as a payment from a flat, with one of these categories
export const incomeTypes = ['parking_income', 'lift_usage_charges', 'other_income'] as const;
export type IncomeType = (typeof incomeTypes)[number];

export type NewIncome = { flatNumber: string; type: IncomeType; amount: number; date: string; method: Method };

export type MonthIncome = {
  month: string;
  earlier?: string;
  later?: string;
  total: number;
  income: { id: string; flatNumber: string; type: IncomeType; date: string; amount: number }[];
};

// GET /income-payments?period=2027-01
export const getIncome = async (month?: string): Promise<MonthIncome> => sampleIncome(month);

// POST /maintenance-payments with a category. Gives the receipt id. Send key as the Idempotency-Key header.
export const saveIncome = async (income: NewIncome, key: string): Promise<string> => sampleSaveIncome(income, key);
