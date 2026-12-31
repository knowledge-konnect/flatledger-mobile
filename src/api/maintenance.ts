import { api } from '@/api/client';

export type MonthFlat = {
  id: string;
  number: string;
  owner: string;
  phone: string;
  tenant: string;
  tenantPhone: string;
  state: 'paid' | 'partPaid' | 'due'; // paid means old dues are cleared too
  paid: number;
  oldDues: number; // from before this month
  toPay: number; // old dues included
  advance: number; // paid more than was due
  paidOn?: string; // 2027-01-05
  receipt?: string; // the last payment of the month
};

export type Maintenance = {
  society: string;
  month: string; // 2027-01
  earlier?: string;
  later?: string;
  billed: number;
  received: number;
  flats: MonthFlat[];
};

type ApiMonth = {
  societyName: string;
  period: string;
  earlierPeriod?: string;
  laterPeriod?: string;
  billed: number;
  received: number;
  flats: {
    flatPublicId: string;
    flatNo: string;
    ownerName?: string;
    contactMobile?: string;
    tenantName?: string;
    tenantMobile?: string;
    paid: number;
    oldDues: number;
    toPay: number; // below zero is an advance
    status: MonthFlat['state'];
    lastReceiptId?: string;
    lastPaidOn?: string;
  }[];
};

export async function getMaintenance(month?: string): Promise<Maintenance> {
  const data = await api<ApiMonth>(`/maintenance-payments/month${month ? `?period=${month}` : ''}`);
  return {
    society: data.societyName,
    month: data.period,
    earlier: data.earlierPeriod ?? undefined,
    later: data.laterPeriod ?? undefined,
    billed: data.billed,
    received: data.received,
    flats: data.flats
      .map((flat) => ({
        id: flat.flatPublicId,
        number: flat.flatNo,
        owner: flat.ownerName ?? '',
        phone: (flat.contactMobile ?? '').slice(-10),
        tenant: flat.tenantName ?? '',
        tenantPhone: (flat.tenantMobile ?? '').slice(-10),
        state: flat.status,
        paid: flat.paid,
        oldDues: Math.max(0, flat.oldDues),
        toPay: Math.max(0, flat.toPay),
        advance: Math.max(0, -flat.toPay),
        paidOn: flat.lastPaidOn?.slice(0, 10),
        receipt: flat.lastReceiptId ?? undefined,
      }))
      .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })),
  };
}
