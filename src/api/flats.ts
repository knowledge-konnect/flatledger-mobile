import { sampleFlat, sampleFlats, sampleRemoveFlat, sampleSaveFlat } from '@/sample/society';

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
  month: string;
  toPay: number; // old dues included
  oldDues: number;
  payments: { id: string; date: string; method: 'upi' | 'cash' | 'bank_transfer'; amount: number }[]; // newest first
};

// GET /flats. The API answers 404 when there are no flats yet, so treat that as an empty list.
export const getFlats = async (): Promise<Flat[]> => sampleFlats();

// GET /flats/{id}, /flats/{id}/financial-summary and /maintenance-payments/flat/{id}
export const getFlat = async (id: string): Promise<FlatDetails> => sampleFlat(id);

// POST /flats without an id, PUT /flats with one
export const saveFlat = async (flat: Flat): Promise<void> => sampleSaveFlat(flat);

// DELETE /flats/{id}. The API refuses while the flat has unpaid bills.
export const removeFlat = async (id: string): Promise<void> => sampleRemoveFlat(id);
