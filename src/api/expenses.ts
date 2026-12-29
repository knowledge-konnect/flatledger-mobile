import { sampleExpenses, sampleRemoveExpense, sampleSaveExpense } from '@/sample/society';

// Codes from GET /expenses/categories
export const expenseTypes = ['electricity', 'water', 'watchman_salary', 'cleaning_salary', 'repairs', 'lift_maintenance', 'generator_maintenance', 'cctv_maintenance', 'solar_maintenance', 'internet_wifi', 'general_maintenance', 'others'] as const;
export type ExpenseType = (typeof expenseTypes)[number];

export type Expense = { id: string; type: ExpenseType; note: string; date: string; amount: number };

export type MonthExpenses = { month: string; earlier?: string; later?: string; total: number; expenses: Expense[] };

// GET /expenses/range
export const getExpenses = async (month?: string): Promise<MonthExpenses> => sampleExpenses(month);

// POST /expenses without an id, PUT /expenses/{id} with one
export const saveExpense = async (expense: Expense): Promise<void> => sampleSaveExpense(expense);

// DELETE /expenses/{id}
export const removeExpense = async (id: string): Promise<void> => sampleRemoveExpense(id);
