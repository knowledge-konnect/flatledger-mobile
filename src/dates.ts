const two = (value: number) => String(value).padStart(2, '0');
const toText = (date: Date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

// Days are text like 2027-01-05, in the phone's own time zone
export const today = () => toText(new Date());

// The first day of a month
export const isFirst = (day: string) => day.endsWith('-01');

export function addDays(day: string, days: number, months = 0) {
  const [year, month, date] = day.split('-').map(Number);
  return toText(new Date(year, month - 1 + months, date + days));
}
