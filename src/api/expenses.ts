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

export async function getExpenseTypes(): Promise<ExpenseType[]> {
  const { categories } = await api<{ categories: { code: string; displayName: string }[] }>('/expenses/categories');
  return categories.map(({ code, displayName }) => ({ code, name: names[code] ?? displayName }));
}

type ApiExpense = { publicId: string; dateIncurred: string; categoryCode: string; vendor?: string; description?: string; amount: number };

export async function getExpenses(asked?: string): Promise<MonthExpenses> {
  const at = monthsAround(asked, (await getSociety()).firstDay);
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

// Without an id it is a new expense
export function saveExpense({ id, type, vendor, note, date, amount }: Expense) {
  const body = { date, categoryCode: type, vendor, description: note, amount };
  return id ? api<void>(`/expenses/${id}`, { method: 'PUT', body }) : api<void>('/expenses', { method: 'POST', body });
}

export const removeExpense = (id: string) => api<void>(`/expenses/${id}`, { method: 'DELETE' });
