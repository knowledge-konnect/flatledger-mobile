import { api } from '@/api/client';
import { getMaintenance } from '@/api/maintenance';
import { getBill } from '@/api/society';
import { today } from '@/dates';

export type Home = {
  society: string;
  month: string; // 2027-01
  billed: number;
  received: number;
  flats: number;
  flatsPaid: number;
  due: number;
  dueDay: number;
  withoutPhone: string[]; // flats that cannot get a reminder yet
  moneyLeft: number;
  spent: number;
  expenses: number;
  otherIncome: number;
};

type ApiDashboard = { snapshot: { present_balance: number; total_expense: number; other_income: number } };

export async function getHome(): Promise<Home> {
  const [month, { snapshot }, bill, { expenses }] = await Promise.all([
    getMaintenance(),
    api<ApiDashboard>('/dashboard'),
    getBill(),
    api<{ expenses: unknown[] }>(`/expenses/range?startDate=${today().slice(0, 7)}-01&endDate=${today()}`),
  ]);
  return {
    society: month.society,
    month: month.month,
    billed: month.billed,
    received: month.received,
    flats: month.flats.length,
    flatsPaid: month.flats.filter((flat) => flat.state === 'paid').length,
    due: month.flats.reduce((sum, flat) => sum + flat.toPay, 0),
    dueDay: bill.dueDay,
    withoutPhone: month.flats.filter((flat) => !flat.phone && !flat.tenantPhone).map((flat) => flat.id),
    moneyLeft: snapshot.present_balance,
    spent: snapshot.total_expense,
    expenses: expenses.length,
    otherIncome: snapshot.other_income,
  };
}
