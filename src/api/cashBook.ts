import { api } from '@/api/client';
import { getExpenses, getExpenseTypes } from '@/api/expenses';
import type { IncomeType } from '@/api/income';
import { addDays } from '@/dates';
import { text } from '@/en';

export type CashEntry = {
  date: string;
  title: string; // Flat 101, Electricity
  note: string;
  type?: string; // code, for expenses
  amount: number; // below zero went out
  left: number; // money after this entry
};

export type CashBook = { month: string; earlier?: string; later?: string; start: number; came: number; went: number; left: number; entries: CashEntry[] }; // newest first

type ApiBook = {
  opening_balance: number;
  total_opening_fund: number; // the money at setup, in the first month
  entries: { date: string; entry_type: string; category?: string; credit: number; debit: number; reference?: string; notes?: string }[]; // oldest first
};

export async function getCashBook(asked?: string): Promise<CashBook> {
  const [{ month, earlier, later, expenses }, types] = await Promise.all([getExpenses(asked), getExpenseTypes()]);
  const book = await api<ApiBook>(`/reports/fund-ledger?startDate=${month}-01&endDate=${addDays(`${month}-01`, -1, 1)}`);
  const start = book.opening_balance + book.total_opening_fund;
  const waiting = [...expenses]; // gives the type, which the book does not have
  const entries: CashEntry[] = [];
  let left = start;

  for (const { date, entry_type: kind, category, credit, debit, reference = '', notes } of book.entries) {
    if (kind === 'opening_fund') continue;
    left += credit - debit;
    if (debit) {
      const at = waiting.findIndex((one) => one.date === date && one.amount === debit && one.note === (notes ?? ''));
      const [expense] = at < 0 ? [] : waiting.splice(at, 1);
      const type = expense?.type ?? reference;
      const name = types.find((one) => one.code === type)?.name ?? reference;
      entries.push({ date, title: name, note: [expense?.vendor, notes].filter((word, i, all) => word && word !== name && all.indexOf(word) === i).join(', '), type, amount: -debit, left });
      continue;
    }
    const [number, ...owner] = reference.split(' - ');
    const income = category && category !== 'maintenance' ? text.kinds[category as IncomeType] : '';
    const title = owner.length ? text.flat(number) : income;
    const note = owner.length ? [income, owner.join(' - ')].filter((word) => word && word !== 'Unknown').join(', ') : '';
    // A payment that clears an old balance and a bill comes in parts. Show it once.
    const before = entries[entries.length - 1];
    if (before?.date === date && before.title === title && before.note === note && before.amount > 0) Object.assign(before, { amount: before.amount + credit, left });
    else entries.push({ date, title, note, amount: credit, left });
  }

  const total = (list: CashEntry[]) => Math.abs(list.reduce((sum, one) => sum + one.amount, 0));
  return { month, earlier, later, start, came: total(entries.filter((one) => one.amount > 0)), went: total(entries.filter((one) => one.amount < 0)), left, entries: entries.reverse() };
}
