import { startSociety } from '@/sample/society';

export type Setup = {
  monthlyAmount: number;
  dueDay: number; // 1 to 28
  flats: string[];
  moneyToday: number;
  oldDues: { flat: string; amount: number }[]; // before this month, never below zero
};

// Sample only. The FlatLedger API needs these calls, in this order:
// 1. PUT  /societies/{id}/maintenance-config   amount first, because step 2 creates this month's bills
// 2. POST /flats/bulk
// 3. POST /opening-balance, or /opening-balance/confirm-none when money and dues are both zero
export const finishSetup = async (setup: Setup) => startSociety(setup);
