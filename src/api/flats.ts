import { api } from '@/api/client';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { getBill } from '@/api/society';

export type Flat = {
  id: string;
  number: string;
  owner: string;
  phone: string; // 10 digits
  lives: 'owner' | 'tenant' | 'empty';
  tenant: string;
  tenantPhone: string;
  amount: number; // monthly maintenance of this flat
};

export type FlatDetails = {
  flat: Flat;
  society: string;
  month: string;
  toPay: number; // old dues included
  oldDues: number;
  advance: number;
  unpaid: { month?: string; amount: number }[]; // oldest first. Without a month it is the old balance from setup
  months: { month: string; state: MonthFlat['state'] }[]; // the last 6 bills, oldest first
  payments: { id: string; date: string; method: string; amount: number }[]; // maintenance only, newest first
};

type ApiFlat = {
  publicId: string;
  flatNo: string;
  ownerName?: string;
  contactMobile?: string;
  contactEmail?: string;
  tenantName?: string;
  tenantMobile?: string;
  tenantEmail?: string;
  maintenanceAmount: number;
  statusName: string;
};

const kindOf = (status: string): Flat['lives'] => (/vacant|empty/i.test(status) ? 'empty' : /tenant|rent/i.test(status) ? 'tenant' : 'owner');

const toFlat = (flat: ApiFlat): Flat => ({
  id: flat.publicId,
  number: flat.flatNo,
  owner: flat.ownerName ?? '',
  phone: (flat.contactMobile ?? '').slice(-10),
  lives: kindOf(flat.statusName),
  tenant: flat.tenantName ?? '',
  tenantPhone: (flat.tenantMobile ?? '').slice(-10),
  amount: flat.maintenanceAmount,
});

const inOrder = (a: Flat, b: Flat) => a.number.localeCompare(b.number, undefined, { numeric: true });

export const getFlats = async (): Promise<Flat[]> => (await api<{ flats: ApiFlat[] }>('/flats')).flats.map(toFlat).sort(inOrder);

type ApiPayment = { receiptId?: string; publicId: string; paymentDate: string; paymentModeName?: string; amount: number; category?: string; isReversed?: boolean };

type ApiLedger = { bills: { period: string; amount: number; balanceAmount: number }[]; openingBalances: { remainingAmount: number }[] };

export async function getFlat(id: string): Promise<FlatDetails> {
  const [flat, month, { payments }, ledger] = await Promise.all([
    api<ApiFlat>(`/flats/${id}`),
    getMaintenance(),
    api<{ payments: ApiPayment[] }>(`/maintenance-payments/flat/${id}`),
    api<ApiLedger>(`/flats/${id}/ledger`),
  ]);
  const now = month.flats.find((one) => one.id === id);

  // One payment can clear several bills, and the API gives a row for each. Show it once.
  const byReceipt = new Map<string, FlatDetails['payments'][number]>();
  for (const row of payments) {
    if (row.isReversed || (row.category && row.category !== 'maintenance')) continue;
    const receipt = row.receiptId ?? row.publicId;
    const amount = (byReceipt.get(receipt)?.amount ?? 0) + row.amount;
    byReceipt.set(receipt, { id: receipt, date: row.paymentDate.slice(0, 10), method: row.paymentModeName ?? '', amount });
  }
  const bills = [...ledger.bills].sort((a, b) => a.period.localeCompare(b.period));
  return {
    flat: toFlat(flat),
    society: month.society,
    month: month.month,
    toPay: now?.toPay ?? 0,
    oldDues: now?.oldDues ?? 0,
    advance: now?.advance ?? 0,
    unpaid: [
      { amount: ledger.openingBalances.reduce((sum, one) => sum + Math.max(0, one.remainingAmount), 0) },
      ...bills.map((bill) => ({ month: bill.period, amount: bill.balanceAmount })),
    ].filter(({ amount }) => amount > 0),
    months: bills.slice(-6).map(({ period, amount, balanceAmount }) => ({ month: period, state: balanceAmount <= 0 ? 'paid' : balanceAmount < amount ? 'partPaid' : 'due' })),
    payments: [...byReceipt.values()].sort((a, b) => b.date.localeCompare(a.date)),
  };
}

async function statusCode(lives: Flat['lives']) {
  const { statuses } = await api<{ statuses: { code: string; displayName: string }[] }>('/flats/statuses');
  return statuses.find((status) => kindOf(`${status.code} ${status.displayName}`) === lives)?.code;
}

// Without an id it is a new flat, and it also gets this month's bill
export async function saveFlat(flat: Flat): Promise<void> {
  const details = {
    flatNo: flat.number,
    ownerName: flat.owner,
    contactMobile: flat.phone,
    tenantName: flat.tenant,
    tenantMobile: flat.tenantPhone,
    maintenanceAmount: flat.amount || (await getBill()).amount, // empty means the usual amount
    statusCode: await statusCode(flat.lives),
  };
  if (flat.id) {
    // The emails are changed only on the website, so send them back as they are
    const { contactEmail, tenantEmail } = await api<ApiFlat>(`/flats/${flat.id}`);
    await api('/flats', { method: 'PUT', body: { publicId: flat.id, contactEmail, tenantEmail: flat.lives === 'tenant' ? tenantEmail : '', ...details } });
    return;
  }
  const { publicId } = await api<ApiFlat>('/flats', { method: 'POST', body: details });
  // The flat is saved even if this fails, and the next monthly billing makes the bill
  await api('/billing/generate-for-flat', { method: 'POST', body: { flatPublicId: publicId } }).catch(() => {});
}

// The API refuses while the flat has unpaid bills
export const removeFlat = (id: string) => api<void>(`/flats/${id}`, { method: 'DELETE' });
