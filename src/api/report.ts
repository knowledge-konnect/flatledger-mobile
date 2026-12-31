import { api } from '@/api/client';
import { getExpenses, getExpenseTypes, type SpentOn, totalByType } from '@/api/expenses';
import { getMaintenance } from '@/api/maintenance';
import { today } from '@/dates';

export type Report = {
  society: string;
  month: string;
  earlier?: string;
  later?: string;
  start: number; // money on the first day
  maintenance: number; // old dues and advance included
  otherIncome: number;
  spent: number;
  left: number; // money on the last day, or today
  spentOn: SpentOn[];
  flats: number;
  flatsPaid: number;
  toPay: { id: string; number: string; owner: string; amount: number }[];
};

type ApiReport = {
  fund_position: { opening_balance: number; cash_received: number; expenses: number; closing_balance: number };
  payment_summary: { other_income: number };
};

export async function getReport(asked = today().slice(0, 7)): Promise<Report> {
  const [year, month] = asked.split('-').map(Number);
  const [{ fund_position: money, payment_summary: paid }, at, { expenses }, types] = await Promise.all([
    api<ApiReport>(`/reports/monthly?year=${year}&month=${month}`),
    getMaintenance(asked),
    getExpenses(asked),
    getExpenseTypes(),
  ]);
  return {
    society: at.society,
    month: at.month,
    earlier: at.earlier,
    later: at.later,
    start: money.opening_balance,
    maintenance: money.cash_received - paid.other_income,
    otherIncome: paid.other_income,
    spent: money.expenses,
    left: money.closing_balance,
    spentOn: totalByType(expenses, types),
    flats: at.flats.length,
    flatsPaid: at.flats.filter((flat) => flat.state === 'paid').length,
    toPay: at.flats.filter((flat) => flat.toPay).map(({ id, number, owner, toPay }) => ({ id, number, owner, amount: toPay })),
  };
}
