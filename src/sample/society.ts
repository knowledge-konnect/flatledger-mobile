import type { Expense, MonthExpenses } from '@/api/expenses';
import type { Flat, FlatDetails } from '@/api/flats';
import type { Home } from '@/api/home';
import type { IncomeType, MonthIncome, NewIncome } from '@/api/income';
import type { Maintenance, MonthFlat } from '@/api/maintenance';
import type { NewPayment, Receipt } from '@/api/payments';
import type { Report } from '@/api/report';
import type { Setup } from '@/api/setup';
import type { Bill, Society as SocietyInfo } from '@/api/society';
import { addDays, today } from '@/dates';

// Stands in for the FlatLedger API. Delete this folder when the API is connected.
type Payment = NewPayment & {
  id: string;
  kind: 'maintenance' | IncomeType;
  month: string;
  oldDues: number; // the part that cleared old dues
};
type Society = {
  name: string;
  address: string;
  bill: Bill;
  billed: Record<string, number>; // bills already made, by flat
  months: string[]; // billed months, oldest first
  flats: Flat[];
  oldDues: Record<string, number>;
  payments: Payment[];
  expenses: Expense[];
  firstDay: string;
  startMoney: number; // on the first day
};

const newFlat = (number: string, amount: number): Flat => ({ id: number, number, owner: '', phone: '', lives: 'owner', tenant: '', tenantPhone: '', amount });

const billAll = (flats: Flat[]) => Object.fromEntries(flats.map((flat) => [flat.id, flat.amount]));

function demo(): Society {
  const owners = 'Suresh Venkat Kavitha Lakshmi Naveen Rajesh Sunitha Mahesh Ramesh Kiran Swathi Prasad Srinivas Bhavani Ravi Deepa Harish Lavanya Gopal Padma Madhavi Anitha Vijay Sridevi'.split(' ');
  const flats = owners.map((owner, i): Flat => {
    const number = String((Math.floor(i / 6) + 1) * 100 + (i % 6) + 1);
    const rented = i % 7 === 3;
    return { ...newFlat(number, 2000), owner, phone: `0000000${number}`, lives: rented ? 'tenant' : 'owner', tenant: rented ? 'Arjun' : '', tenantPhone: rented ? `0000001${number}` : '' };
  });
  const [year, month, day] = today().split('-').map(Number);
  const months = [5, 4, 3, 2, 1, 0].map((back) => addDays(`${year}-${String(month).padStart(2, '0')}-15`, 0, -back).slice(0, 7));
  const paidNow: Record<string, number> = { 102: 1000, 402: 1000, 104: 0, 203: 0, 301: 0, 404: 0 };
  const payments = months.flatMap((m, at) =>
    flats.map(({ id }, i): Payment => {
      const date = at === 5 ? Math.min(day, 1 + (i % 5)) : 1 + (i % 5);
      return { id: `${m}-${id}`, kind: 'maintenance', flat: id, month: m, oldDues: 0, amount: at === 5 ? (paidNow[id] ?? 2000) : 2000, date: `${m}-0${date}`, method: i % 3 ? 'upi' : 'cash' };
    }),
  );
  const thisMonth = months[5];
  payments.push({ id: 'parking', kind: 'parking_income', flat: '105', month: thisMonth, oldDues: 0, amount: 500, date: `${thisMonth}-01`, method: 'upi' });
  const spend = (m: string, items: [Expense['type'], string, number][]) => items.map(([type, note, amount], i): Expense => ({ id: `${m}-${type}`, type, note, amount, date: `${m}-0${Math.min(m === thisMonth ? day : 9, i + 1)}` }));
  const expenses = months.flatMap((m) =>
    m === thisMonth
      ? spend(m, [['watchman_salary', '', 12000], ['electricity', 'Common lights and lift', 4300], ['water', 'Tanker', 3200], ['repairs', 'Lift door', 1500]])
      : spend(m, [['watchman_salary', '', 18000], ['cleaning_salary', '', 9000], ['electricity', '', 6500], ['water', 'Tanker', 4500], ['lift_maintenance', '', 3000]]),
  );
  return { name: 'Sai Residency', address: 'MG Road, Visakhapatnam', bill: { amount: 2000, dueDay: 5 }, billed: billAll(flats), months, flats, oldDues: { 203: 500 }, payments: payments.filter((p) => p.amount), expenses, firstDay: `${months[0]}-01`, startMoney: 10500 };
}

let society = demo();
let signedUp = { name: 'Your society', address: '' };

export function nameSociety(name: string, address: string) {
  signedUp = { name, address };
}

export function resetSociety() {
  society = demo();
}

export function startSociety(setup: Setup) {
  const flats = setup.flats.map((number) => newFlat(number, setup.monthlyAmount));
  society = {
    ...signedUp,
    bill: { amount: setup.monthlyAmount, dueDay: setup.dueDay },
    billed: billAll(flats),
    months: [today().slice(0, 7)],
    flats,
    oldDues: Object.fromEntries(setup.oldDues.map((due) => [due.flat, due.amount])),
    payments: [],
    expenses: [],
    firstDay: today(),
    startMoney: setup.moneyToday,
  };
}

const thisMonth = () => society.months[society.months.length - 1];
const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);

function find<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((one) => one.id === id);
  if (!item) throw new Error('Not found');
  return item;
}

const billOf = (flat: Flat) => society.billed[flat.id] ?? flat.amount;
const maintenanceOf = (flat: string) => society.payments.filter((p) => p.flat === flat && p.kind === 'maintenance');

// The month asked for, with the months before and after it
function around(month = thisMonth()) {
  const at = society.months.indexOf(month);
  return { month, earlier: society.months[at - 1], later: society.months[at + 1] };
}

function monthFlat(flat: Flat, month: string): MonthFlat {
  const all = maintenanceOf(flat.id);
  const payments = all.filter((p) => p.month === month);
  const paid = sum(payments.map((p) => p.amount - p.oldDues));
  const oldDues = month === thisMonth() ? (society.oldDues[flat.id] ?? 0) - sum(all.map((p) => p.oldDues)) : 0;
  const toPay = Math.max(0, billOf(flat) - paid) + oldDues;
  const { id, number, owner, phone, tenant, tenantPhone } = flat;
  const last = payments[payments.length - 1];
  return { id, number, owner, phone, tenant, tenantPhone, paid, oldDues, toPay, state: !toPay ? 'paid' : paid ? 'partPaid' : 'due', paidOn: last?.date, receipt: last?.id };
}

export const sampleFlats = () => society.flats;

export function sampleFlat(id: string): FlatDetails {
  const flat = find(society.flats, id);
  const { toPay, oldDues } = monthFlat(flat, thisMonth());
  return { flat, month: thisMonth(), toPay, oldDues, payments: maintenanceOf(id).reverse() };
}

export function sampleSaveFlat(flat: Flat) {
  const amount = flat.amount || society.bill.amount;
  if (flat.id) society.flats = society.flats.map((old) => (old.id === flat.id ? { ...flat, amount } : old));
  else society.flats = [...society.flats, { ...flat, id: flat.number, amount }];
}

export function sampleRemoveFlat(id: string) {
  if (sampleFlat(id).toPay) throw new Error('Has unpaid bills');
  society.flats = society.flats.filter((flat) => flat.id !== id);
}

const savedKeys: Record<string, string> = {};

function add(payment: Payment, key: string) {
  society.payments = [...society.payments, payment];
  savedKeys[key] = payment.id;
  return payment.id;
}

export function samplePay(payment: NewPayment, key: string) {
  if (savedKeys[key]) return savedKeys[key];
  const { oldDues } = sampleFlat(payment.flat);
  const id = `new-${key}`;
  return add({ ...payment, id, kind: 'maintenance', month: thisMonth(), oldDues: Math.min(oldDues, payment.amount) }, key);
}

export function sampleReceipt(id: string): Receipt {
  const { flat: flatId, kind, date, method, amount, oldDues, month } = find(society.payments, id);
  const { number, owner, phone, tenant, tenantPhone } = find(society.flats, flatId);
  return { id, kind, society: society.name, flat: { id: flatId, number, owner, phone, tenant, tenantPhone }, date, method, amount, oldDues, month, monthAmount: amount - oldDues, stillToPay: monthFlat(find(society.flats, flatId), month).toPay };
}

export function sampleUndo(id: string) {
  society.payments = society.payments.filter((payment) => payment.id !== id);
}

export function sampleSaveIncome({ flatNumber, type, ...income }: NewIncome, key: string) {
  if (savedKeys[key]) return savedKeys[key];
  const flat = society.flats.find((one) => one.number === flatNumber);
  if (!flat) throw new Error('Not found');
  return add({ ...income, id: `new-${key}`, kind: type, flat: flat.id, month: income.date.slice(0, 7), oldDues: 0 }, key);
}

const newestFirst = <T extends { date: string }>(items: T[]) => [...items].sort((a, b) => b.date.localeCompare(a.date));
const total = (items: { amount: number }[]) => sum(items.map((item) => item.amount));

export function sampleIncome(asked?: string): MonthIncome {
  const at = around(asked);
  const income = society.payments.flatMap(({ id, kind, flat, date, amount }) =>
    kind !== 'maintenance' && date.startsWith(at.month) ? [{ id, type: kind, flatNumber: find(society.flats, flat).number, date, amount }] : [],
  );
  return { ...at, total: total(income), income: newestFirst(income) };
}

export function sampleExpenses(asked?: string): MonthExpenses {
  const at = around(asked);
  const expenses = society.expenses.filter((expense) => expense.date.startsWith(at.month));
  return { ...at, total: total(expenses), expenses: newestFirst(expenses) };
}

export function sampleSaveExpense(expense: Expense) {
  society.expenses = expense.id ? society.expenses.map((old) => (old.id === expense.id ? expense : old)) : [...society.expenses, { ...expense, id: `new-${Date.now()}` }];
}

export function sampleRemoveExpense(id: string) {
  society.expenses = society.expenses.filter((expense) => expense.id !== id);
}

export const sampleSociety = (): SocietyInfo => ({ name: society.name, address: society.address, firstDay: society.firstDay });

export function sampleSaveSociety(details: Pick<SocietyInfo, 'name' | 'address'>) {
  society = { ...society, ...details };
}

export const sampleBill = () => society.bill;

export function sampleSaveBill(bill: Bill) {
  const old = society.bill.amount;
  society = { ...society, bill, flats: society.flats.map((flat) => (flat.amount === old ? { ...flat, amount: bill.amount } : flat)) };
}

export function sampleMaintenance(asked?: string): Maintenance {
  const at = around(asked);
  const flats = society.flats.map((flat) => monthFlat(flat, at.month));
  return { ...at, society: society.name, billed: sum(society.flats.map(billOf)), received: sum(flats.map((flat) => flat.paid)), flats };
}

export function sampleReport(asked?: string): Report {
  const at = around(asked);
  const { flats } = sampleMaintenance(at.month);
  const before = (item: { date: string }) => item.date.slice(0, 7) < at.month;
  const start = society.startMoney + total(society.payments.filter(before)) - total(society.expenses.filter(before));
  const payments = society.payments.filter((p) => p.date.startsWith(at.month));
  const maintenance = total(payments.filter((p) => p.kind === 'maintenance'));
  const otherIncome = total(payments) - maintenance;
  const { expenses, total: spent } = sampleExpenses(at.month);
  const types = [...new Set(expenses.map((expense) => expense.type))];
  const toPay = flats.filter((flat) => flat.toPay);
  return {
    ...at,
    society: society.name,
    start,
    maintenance,
    otherIncome,
    spent,
    left: start + maintenance + otherIncome - spent,
    spentOn: types.map((type) => ({ type, amount: total(expenses.filter((expense) => expense.type === type)) })).sort((a, b) => b.amount - a.amount),
    flats: flats.length,
    flatsPaid: flats.length - toPay.length,
    toPay: toPay.map(({ id, number, owner, toPay: amount }) => ({ id, number, owner, amount })),
  };
}

export function sampleHome(): Home {
  const { society: name, month, billed, received } = sampleMaintenance();
  const { flats, flatsPaid, toPay, left, spent, otherIncome } = sampleReport();
  return { society: name, month, billed, received, flats, flatsPaid, due: total(toPay), dueDay: society.bill.dueDay, withoutPhone: society.flats.filter((flat) => !flat.phone && !flat.tenantPhone).map((flat) => flat.id), moneyLeft: left, spent, expenses: sampleExpenses().expenses.length, otherIncome };
}
