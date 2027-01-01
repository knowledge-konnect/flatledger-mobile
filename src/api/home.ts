import { api } from '@/api/client';
import { type Expense, getExpenses, getExpenseTypes } from '@/api/expenses';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { getBill, getPlan, getSociety, type Plan } from '@/api/society';
import { addDays, today } from '@/dates';

export type MonthMoney = { month: string; came: number; went: number };

// A payment or an expense. The flat is missing for income that is not from a flat.
export type Entry = { date: string; amount: number; flat?: Pick<MonthFlat, 'id' | 'number'>; expense?: Expense & { name: string } };

export type HomeFlat = Pick<MonthFlat, 'id' | 'number' | 'state' | 'receipt'>;

export type Home = {
  society: string;
  month: string; // 2027-01
  earlier?: string;
  later?: string;
  billed: number;
  received: number;
  flats: HomeFlat[];
  due: number;
  dueDay: number;
  withoutPhone: string[]; // flats that cannot get a reminder yet
  moneyLeft: number;
  spent: number;
  otherIncome: number;
  spentBefore?: number; // last month
  months: MonthMoney[]; // up to 6, oldest first
  latest: Entry[]; // of this month, newest first
  deletionDate?: string;
  plan: Plan;
};

type ApiDashboard = {
  snapshot: { present_balance: number; total_expense: number; other_income: number };
  trends: { income: number; other_income: number; expense: number }[]; // the last one is this month
  recent_activity: { date: string; type: 'payment' | 'expense'; amount: number; description: string }[]; // a flat number for payments
};

export async function getHome(asked = today().slice(0, 7)): Promise<Home> {
  const lastDay = addDays(`${asked}-01`, -1, 1);
  const society = getSociety();
  const [month, { snapshot, trends, recent_activity: recent }, bill, { deletionDate, firstDay }, plan, { expenses }, types] = await Promise.all([
    getMaintenance(asked),
    api<ApiDashboard>(`/dashboard?startDate=${asked}-01&endDate=${lastDay < today() ? lastDay : today()}`), // without dates it adds up all months
    getBill(),
    society,
    getPlan(),
    getExpenses(asked, society),
    getExpenseTypes(),
  ]);
  const months = trends
    .map((one, i) => ({ month: addDays(`${month.month}-01`, 0, i + 1 - trends.length).slice(0, 7), came: one.income + one.other_income, went: one.expense }))
    .filter((one) => one.month >= firstDay.slice(0, 7));
  const latest: Entry[] = [
    ...recent.filter((one) => one.type === 'payment').map(({ date, amount, description }) => ({ date: date.slice(0, 10), amount, flat: month.flats.find((flat) => flat.number === description) })),
    ...expenses.map((expense) => ({ date: expense.date, amount: expense.amount, expense: { ...expense, name: types.find((one) => one.code === expense.type)?.name ?? expense.type } })),
  ];
  return {
    society: month.society,
    month: month.month,
    earlier: month.earlier,
    later: month.later,
    billed: month.billed,
    received: month.received,
    flats: month.flats.map(({ id, number, state, receipt }) => ({ id, number, state, receipt })),
    due: month.flats.reduce((sum, flat) => sum + flat.toPay, 0),
    dueDay: bill.dueDay,
    withoutPhone: month.flats.filter((flat) => !flat.phone && !flat.tenantPhone).map((flat) => flat.id),
    moneyLeft: snapshot.present_balance,
    spent: snapshot.total_expense,
    otherIncome: snapshot.other_income,
    spentBefore: months[months.length - 2]?.went,
    months,
    latest: latest.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    deletionDate,
    plan,
  };
}
