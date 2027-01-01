const two = (value: number) => String(value).padStart(2, '0');
const toText = (date: Date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

// Days are text like 2027-01-05, in the phone's own time zone
export const today = () => toText(new Date());

// The day on this phone at a time from the API
export const dayOf = (time: string) => toText(new Date(time));

export const daysUntil = (day: string) => Math.round((Date.parse(day) - Date.parse(today())) / 86_400_000);

export const dueDate = (month: string, dueDay: number) => `${month}-${two(dueDay)}`;

// The first day of a month
export const isFirst = (day: string) => day.endsWith('-01');

// The month asked for, or this month, with the ones before and after it that can be opened
export function monthsAround(asked: string | undefined, firstDay: string) {
  const now = today().slice(0, 7);
  const month = asked ?? now;
  const move = (by: number) => addDays(`${month}-01`, 0, by).slice(0, 7);
  return { month, earlier: month > firstDay.slice(0, 7) ? move(-1) : undefined, later: month < now ? move(1) : undefined };
}

export function addDays(day: string, days: number, months = 0) {
  const [year, month, date] = day.split('-').map(Number);
  return toText(new Date(year, month - 1 + months, date + days));
}
