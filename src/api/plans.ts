import { api } from '@/api/client';
import { getPlan, type Plan } from '@/api/society';

const website = process.env.EXPO_PUBLIC_WEB_URL ?? 'https://www.flatledger.in';

// Google Play does not allow paying on a website from inside an app. Build with EXPO_PUBLIC_PAYING=off for the Play Store.
export const canPay = process.env.EXPO_PUBLIC_PAYING !== 'off';

export type Price = { id: string; flats: number; months: number; price: number };

type SavedPrice = { id: string; maxFlats: number; durationMonths: number; price: number };

export async function getPlanAndPrices(): Promise<{ plan: Plan; prices: Price[] }> {
  const [plan, { plans }] = await Promise.all([getPlan(), api<{ plans: SavedPrice[] }>('/plans')]);
  const prices = plans.map(({ id, maxFlats, durationMonths, price }) => ({ id, flats: maxFlats, months: durationMonths, price }));
  return { plan, prices: prices.sort((a, b) => a.flats - b.flats) };
}

// Makes an order and gives the address of the page to pay it on
export async function startPaying(id: string) {
  const { orderId } = await api<{ orderId: string }>('/payments/create-order', { method: 'POST', body: { planId: id } });
  return `${website}/pay/${orderId}`;
}
