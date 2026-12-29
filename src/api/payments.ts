import type { FlatDetails } from '@/api/flats';
import type { IncomeType } from '@/api/income';
import { sampleReceipt, samplePay, sampleUndo } from '@/sample/society';

export type Method = FlatDetails['payments'][number]['method'];

export type NewPayment = { flat: string; amount: number; date: string; method: Method };

export type Receipt = {
  id: string;
  kind: 'maintenance' | IncomeType;
  society: string;
  flat: { id: string; number: string; owner: string; phone: string; tenant: string; tenantPhone: string };
  date: string;
  method: Method;
  amount: number;
  oldDues: number; // part of amount that cleared old dues
  month: string;
  monthAmount: number; // part of amount for the month
  stillToPay: number;
};

// POST /maintenance-payments. The API clears old dues first, then bills.
// Send key as the Idempotency-Key header, so tapping twice never saves twice.
export const savePayment = async (payment: NewPayment, key: string): Promise<string> => samplePay(payment, key);

// GET /maintenance-payments/{id}
export const getReceipt = async (id: string): Promise<Receipt> => sampleReceipt(id);

// DELETE /maintenance-payments/{id}. The flat owes the money again.
export const undoPayment = async (id: string): Promise<void> => sampleUndo(id);
