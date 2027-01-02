import { api } from '@/api/client';
import type { IncomeType } from '@/api/income';

export type Method = { code: string; name: string }; // upi, UPI

export type NewPayment = { flat: string; amount: number; date: string; method: string };

export type Receipt = {
  id: string;
  kind: 'maintenance' | IncomeType;
  society: string;
  flat?: { id: string; number: string; owner: string; phone: string; tenant: string; tenantPhone: string }; // none for income of the society itself
  date: string;
  method: string; // UPI
  amount: number;
  oldDues: number; // part of amount that cleared old dues
  bills: { month: string; amount: number }[]; // parts that paid monthly bills
  advance: number; // part that is kept for later
  stillToPay: number;
};

// UPI first, because most people pay with it
export async function getMethods(): Promise<Method[]> {
  const { modes } = await api<{ modes: { code: string; displayName: string }[] }>('/payment-modes');
  return modes.map(({ code, displayName }) => ({ code, name: displayName })).sort((a, b) => Number(b.code === 'upi') - Number(a.code === 'upi'));
}

export type ApiNewPayment = { flatPublicId?: string; amount: number; paymentDate: string; paymentModeCode: string; category?: string };

// Gives the receipt id. The key stands for one opened form: sent twice, it is saved once.
// So it can be tried again when the internet is weak.
export async function postPayment(payment: ApiNewPayment, key: string, allowDuplicate: boolean) {
  const { receiptId } = await api<{ receiptId: string }>('/maintenance-payments', {
    method: 'POST',
    body: { ...payment, paymentDate: `${payment.paymentDate}T00:00:00Z`, allowDuplicate },
    headers: { 'Idempotency-Key': key },
    patient: true,
  });
  return receiptId;
}

// The API clears old dues first, then the oldest bill. Extra money stays as advance.
export const savePayment = ({ flat, amount, date, method }: NewPayment, key: string, allowDuplicate: boolean) =>
  postPayment({ flatPublicId: flat, amount, paymentDate: date, paymentModeCode: method }, key, allowDuplicate);

export type NewPayments = { flats: { id: string; amount: number }[]; date: string; method: string };
export type ManySaved = Record<string, { receipt: string; amount: number; left: number }>; // by flat

// Saves all of them or none
export async function savePayments({ flats, date, method }: NewPayments, key: string, allowDuplicate: boolean): Promise<ManySaved> {
  const saved = await api<{ flatPublicId: string; receiptId: string; amount: number; outstandingAfterPayment?: number }[]>('/maintenance-payments/many', {
    method: 'POST',
    body: { paymentDate: `${date}T00:00:00Z`, paymentModeCode: method, flats: flats.map(({ id, amount }) => ({ flatPublicId: id, amount })), allowDuplicate },
    headers: { 'Idempotency-Key': key },
    patient: true,
  });
  return Object.fromEntries(saved.map((one) => [one.flatPublicId, { receipt: one.receiptId, amount: one.amount, left: Math.max(0, one.outstandingAfterPayment ?? 0) }]));
}

type ApiReceipt = {
  receiptId: string;
  category?: string;
  societyName?: string;
  flatPublicId?: string;
  flatNo?: string;
  ownerName?: string;
  contactMobile?: string;
  tenantName?: string;
  tenantMobile?: string;
  paymentDate: string;
  paymentModeName?: string;
  amount: number;
  oldDues: number;
  bills: { period: string; amount: number }[];
  advance: number;
  stillToPay?: number;
};

export async function getReceipt(id: string): Promise<Receipt> {
  const data = await api<ApiReceipt>(`/maintenance-payments/receipts/${id}`);
  return {
    id: data.receiptId,
    kind: (data.category || 'maintenance') as Receipt['kind'],
    society: data.societyName ?? '',
    flat: data.flatPublicId
      ? {
          id: data.flatPublicId,
          number: data.flatNo ?? '',
          owner: data.ownerName ?? '',
          phone: (data.contactMobile ?? '').slice(-10),
          tenant: data.tenantName ?? '',
          tenantPhone: (data.tenantMobile ?? '').slice(-10),
        }
      : undefined,
    date: data.paymentDate.slice(0, 10),
    method: data.paymentModeName ?? '',
    amount: data.amount,
    oldDues: data.oldDues,
    bills: data.bills.map(({ period, amount }) => ({ month: period, amount })),
    advance: data.advance,
    stillToPay: Math.max(0, data.stillToPay ?? 0),
  };
}

// The flat owes the money again
export const undoPayment = (id: string) => api<void>(`/maintenance-payments/${id}`, { method: 'DELETE' });
export const undoPayments = (receiptIds: string[]) => api<void>('/maintenance-payments/many/undo', { method: 'POST', body: { receiptIds } });
