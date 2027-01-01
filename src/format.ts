import { dayOf, today } from '@/dates';
import { text } from '@/en';

export const rupees = (amount: number) => '₹' + amount.toLocaleString('en-IN');

// UPI, cash
export const paidBy = (method: string) => (method === method.toUpperCase() ? method : method.toLowerCase());

export const monthName = (date: string) => text.months[Number(date.slice(5, 7)) - 1];

// These take API dates: 2027-01 or 2027-01-05
export const shortMonth = (date: string) => monthName(date).slice(0, 3);
export const monthYear = (date: string) => `${monthName(date)} ${date.slice(0, 4)}`;
export const shortMonthYear = (date: string) => `${shortMonth(date)} ${date.slice(0, 4)}`;
export const day = (date: string) => `${Number(date.slice(8))} ${monthName(date)}`;
export const fullDay = (date: string) => `${day(date)} ${date.slice(0, 4)}`;
export const shortDay = (date: string) => `${Number(date.slice(8))} ${shortMonth(date)}`;

// 10:30 today, or 5 Jan, 10:30
export function updated(time: string) {
  const at = new Date(time);
  const clock = `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`;
  return text.updated(dayOf(time) === today() ? '' : `${shortDay(dayOf(time))}, `, clock);
}
