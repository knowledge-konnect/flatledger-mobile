import { api } from '@/api/client';
import { getMaintenance } from '@/api/maintenance';
import { getBill, getPlan, getSociety, type Plan } from '@/api/society';
import { today } from '@/dates';

export type Home = {
  society: string;
  month: string; // 2027-01
  billed: number;
  received: number;
  paid: boolean[]; // one for each flat
  due: number;
  dueDay: number;
  withoutPhone: string[]; // flats that cannot get a reminder yet
  moneyLeft: number;
  spent: number;
  otherIncome: number;
  deletionDate?: string;
  plan: Plan;
};

type ApiDashboard = { snapshot: { present_balance: number; total_expense: number; other_income: number } };

export async function getHome(): Promise<Home> {
  const [month, { snapshot }, bill, { deletionDate }, plan] = await Promise.all([
    getMaintenance(),
    api<ApiDashboard>(`/dashboard?startDate=${today().slice(0, 7)}-01&endDate=${today()}`), // without dates it adds up all months
    getBill(),
    getSociety(),
    getPlan(),
  ]);
  return {
    society: month.society,
    month: month.month,
    billed: month.billed,
    received: month.received,
    paid: month.flats.map((flat) => flat.state === 'paid'),
    due: month.flats.reduce((sum, flat) => sum + flat.toPay, 0),
    dueDay: bill.dueDay,
    withoutPhone: month.flats.filter((flat) => !flat.phone && !flat.tenantPhone).map((flat) => flat.id),
    moneyLeft: snapshot.present_balance,
    spent: snapshot.total_expense,
    otherIncome: snapshot.other_income,
    deletionDate,
    plan,
  };
}
