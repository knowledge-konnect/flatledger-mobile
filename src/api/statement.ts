import { api } from '@/api/client';
import { type FlatDetails, getFlat } from '@/api/flats';

export type StatementEntry = {
  date?: string; // missing for the old balance at the start
  month?: string; // for a bill
  method?: string; // for a payment
  amount: number; // below zero lowers what the flat has to pay
  toPay: number; // after this entry, below zero is paid extra
};

export type Statement = { details: FlatDetails; entries: StatementEntry[] }; // oldest first

type ApiLedger = { closingBalance: number; entries: { period?: string; charge: number }[] };

export async function getStatement(id: string): Promise<Statement> {
  const [details, ledger] = await Promise.all([getFlat(id), api<ApiLedger>(`/flats/${id}/ledger`)]);
  const entries = [
    ...ledger.entries.filter((one) => one.period).map((one) => ({ date: `${one.period}-01`, month: one.period, amount: one.charge })),
    ...details.payments.map((one) => ({ date: one.date, method: one.method, amount: -one.amount })),
  ].sort((a, b) => a.date.localeCompare(b.date) || b.amount - a.amount); // on the same day the bill comes first

  // What is not a bill or a payment was there at the start
  let toPay = ledger.closingBalance - entries.reduce((sum, one) => sum + one.amount, 0);
  const start = toPay ? [{ amount: toPay, toPay }] : [];
  return { details, entries: [...start, ...entries.map((one) => ({ ...one, toPay: (toPay += one.amount) }))] };
}
