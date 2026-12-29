import type { ExpenseType } from '@/api/expenses';
import { sampleReport } from '@/sample/society';

export type Report = {
  society: string;
  month: string;
  earlier?: string;
  later?: string;
  start: number; // money on the first day
  maintenance: number; // old dues included
  otherIncome: number;
  spent: number;
  left: number; // money on the last day, or today
  spentOn: { type: ExpenseType; amount: number }[]; // biggest first
  flats: number;
  flatsPaid: number;
  toPay: { id: string; number: string; owner: string; amount: number }[];
};

// GET /reports/fund-ledger, /reports/income-vs-expense and /reports/collection-summary
export const getReport = async (month?: string): Promise<Report> => sampleReport(month);
