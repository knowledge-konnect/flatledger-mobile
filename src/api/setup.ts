import { api, ApiError } from '@/api/client';
import { getFlats } from '@/api/flats';
import { getBill, getSociety, saveBill } from '@/api/society';

export type Setup = {
  monthlyAmount: number;
  dueDay: number; // 1 to 28
  flats: string[];
  firstDay: string; // accounts are kept from this day
  money: number; // on that day
  oldDues: { flat: string; amount: number }[]; // before that day, never below zero
};

type Status = { isApplied: boolean; isConfirmedNone: boolean };

export async function isSetupDone() {
  const { isApplied, isConfirmedNone } = await api<Status>('/opening-balance/status');
  return isApplied || isConfirmedNone;
}

// What is already saved, here earlier or on the website
export async function getSavedSetup() {
  const [bill, flats] = await Promise.all([getBill(), getFlats()]);
  return { amount: bill.amount, dueDay: bill.amount ? bill.dueDay : undefined, flats: flats.map((flat) => flat.number) };
}

// Safe to run again after the internet failed halfway: each part looks at what is already saved.
// flatsSaved tells the screen which flats are saved, even when a later part fails.
export async function finishSetup(setup: Setup, flatsSaved: (numbers: string[]) => void) {
  if (await isSetupDone()) return;

  if ((await getSociety()).firstDay !== setup.firstDay) await api('/societies/{society}/start-date', { method: 'PUT', body: { startDate: setup.firstDay } });
  await saveBill({ amount: setup.monthlyAmount, dueDay: setup.dueDay }); // before the flats, because they take this amount

  let flats = await getFlats();
  const missing = setup.flats.filter((number) => !flats.some((flat) => flat.number === number));
  if (missing.length) {
    const { failed } = await api<{ failed: { error: string }[] }>('/flats/bulk', { method: 'POST', body: { flats: missing.map((flatNo) => ({ flatNo, statusCode: 'owner_occupied' })) } });
    flats = await getFlats();
    flatsSaved(flats.map((flat) => flat.number));
    if (failed.length) throw new ApiError(failed[0].error, 400);
  }

  // The last part. It also makes the first bills, so nothing can be billed before the old dues are in.
  if (!setup.money && !setup.oldDues.length) {
    await api('/opening-balance/confirm-none', { method: 'POST' });
    return;
  }
  const items = setup.oldDues.map(({ flat, amount }) => ({ flatPublicId: flats.find((one) => one.number === flat)!.id, amount }));
  await api('/opening-balance', { method: 'POST', body: { transactionDate: setup.firstDay, society_opening_amount: setup.money, items } });
}
