import { sampleMaintenance } from '@/sample/society';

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

// The API has no single call for this yet:
// totals from GET /maintenance-payments/summary, and each flat from GET /flats/{id}/ledger
export const getMaintenance = async (month?: string): Promise<Maintenance> => sampleMaintenance(month);
