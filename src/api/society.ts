import { api } from '@/api/client';
import { dayOf } from '@/dates';

export type Society = { name: string; address: string; firstDay: string; deletionDate?: string }; // the API refuses payments and expenses before firstDay
export type Bill = { amount: number; dueDay: number }; // dueDay is 1 to 28

type SavedBill = { defaultMonthlyCharge: number; dueDayOfMonth: number; lateFeePerMonth: number; gracePeriodDays: number };

export async function getSociety(): Promise<Society> {
  const saved = await api<{ name: string; address?: string; onboardingDate: string; deletionDate?: string }>('/societies/{society}');
  return { name: saved.name, address: saved.address ?? '', firstDay: saved.onboardingDate, deletionDate: saved.deletionDate ?? undefined };
}

export const saveSociety = (details: Pick<Society, 'name' | 'address'>) => api<void>('/societies/{society}', { method: 'PUT', body: details });

// Everything is deleted 30 days later, unless an admin stops it
const deletionPath = '/societies/{society}/deletion';
export const requestDeletion = (password: string) => api<void>(deletionPath, { method: 'POST', body: { password } });
export const cancelDeletion = () => api<void>(deletionPath, { method: 'DELETE' });

export type Plan = { trial: boolean; ended: boolean; endsOn?: string };

type SavedPlan = { status: string; accessAllowed: boolean; trialEndDate?: string; currentPeriodEnd?: string };

export async function getPlan(): Promise<Plan> {
  const { status, accessAllowed, trialEndDate, currentPeriodEnd } = await api<SavedPlan>('/subscriptions/status');
  const trial = status === 'trial';
  const end = trial ? trialEndDate : currentPeriodEnd;
  return { trial, ended: !accessAllowed, endsOn: end && dayOf(end) };
}

const billPath = '/societies/{society}/maintenance-config';

export async function getBill(): Promise<Bill> {
  const saved = await api<SavedBill>(billPath);
  return { amount: saved.defaultMonthlyCharge, dueDay: saved.dueDayOfMonth };
}

// Bills already made do not change. Late fee settings from the website stay as they are.
export async function saveBill({ amount, dueDay }: Bill) {
  const saved = await api<SavedBill>(billPath);
  await api(billPath, { method: 'PUT', body: { ...saved, defaultMonthlyCharge: amount, dueDayOfMonth: dueDay } });
}
