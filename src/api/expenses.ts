import { api } from '@/api/client';
import { getSociety } from '@/api/society';
import { addDays, monthsAround, today } from '@/dates';
import { text } from '@/en';

export type ExpenseType = { code: string; name: string }; // electricity, Electricity

export type Expense = {
  id: string;
  type: string; // code
  vendor: string; // filled in on the website only
  note: string;
  date: string;
  amount: number;
};

export type MonthExpenses = { month: string; earlier?: string; later?: string; total: number; expenses: Expense[] }; // newest first

const names: Record<string, string> = text.expenseTypes;

let types: ExpenseType[] | undefined; // the same for every society, so asked only once

export async function getExpenseTypes(): Promise<ExpenseType[]> {
  if (!types) {
    const { categories } = await api<{ categories: { code: string; displayName: string }[] }>('/expenses/categories');
    types = categories.map(({ code, displayName }) => ({ code, name: names[code] ?? displayName }));
  }
  return types;
}

// Last month's expenses that are not there this month
export const notAddedYet = (before: Expense[], now: Expense[]) => before.filter((a) => !now.some((b) => a.type === b.type && a.vendor === b.vendor && a.note === b.note));

// For a new expense: the types used most come first and Other comes last, and last month's expenses
// that are not added this month yet
export async function getNewExpense() {
  const [types, now, before] = await Promise.all([getExpenseTypes(), getExpenses(), getExpenses(addDays(`${today().slice(0, 7)}-01`, 0, -1).slice(0, 7))]);
  const used = (code: string) => [...now.expenses, ...before.expenses].filter((one) => one.type === code).length - (/^other/.test(code) ? 1000 : 0);
  return {
    types: [...types].sort((a, b) => used(b.code) - used(a.code)),
    again: notAddedYet(before.expenses, now.expenses),
  };
}

export type SpentOn = { code: string; type: string; amount: number };

// The total of each type, biggest first
export const totalByType = (expenses: Expense[], types: ExpenseType[]): SpentOn[] =>
  types
    .map(({ code, name }) => ({ code, type: name, amount: expenses.filter((one) => one.type === code).reduce((sum, one) => sum + one.amount, 0) }))
    .filter((one) => one.amount)
    .sort((a, b) => b.amount - a.amount);

type ApiExpense = { publicId: string; dateIncurred: string; categoryCode: string; vendor?: string; description?: string; amount: number };

export async function getExpenses(asked?: string, society = getSociety()): Promise<MonthExpenses> {
  const at = monthsAround(asked, (await society).firstDay);
  const lastDay = addDays(`${at.month}-01`, -1, 1);
  const { expenses } = await api<{ expenses: ApiExpense[] }>(`/expenses/range?startDate=${at.month}-01&endDate=${lastDay < today() ? lastDay : today()}`);
  return {
    ...at,
    total: expenses.reduce((sum, one) => sum + one.amount, 0),
    expenses: expenses
      .map((one) => ({ id: one.publicId, type: one.categoryCode, vendor: one.vendor ?? '', note: one.description ?? '', date: one.dateIncurred.slice(0, 10), amount: one.amount }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  };
}

// What was spent in the month before, to compare. Empty for the first month of the society.
export async function getSpentBefore(asked?: string) {
  const { earlier } = monthsAround(asked, (await getSociety()).firstDay);
  return earlier ? getExpenses(earlier) : undefined;
}

const toApi = ({ type, vendor, note, date, amount }: Expense) => ({ date, categoryCode: type, vendor, description: note, amount });

// Saves all of them or none
export const saveExpenses = (expenses: Expense[]) => api<void>('/expenses/many', { method: 'POST', body: { expenses: expenses.map(toApi) } });

// Without an id it is a new expense
export function saveExpense(expense: Expense) {
  const { id } = expense;
  const body = toApi(expense);
  return id ? api<void>(`/expenses/${id}`, { method: 'PUT', body }) : api<void>('/expenses', { method: 'POST', body });
}

export const removeExpense = (id: string) => api<void>(`/expenses/${id}`, { method: 'DELETE' });
