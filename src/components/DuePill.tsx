import { Pill } from '@/components/Pill';
import { daysUntil } from '@/dates';
import { text } from '@/en';
import { day } from '@/format';

const words = text.due;

// How near the last day to pay is
export function DuePill({ date }: { date: string }) {
  const days = daysUntil(date);
  if (days < 0) return <Pill tone="due" title={words.late(-days)} />;
  if (days > 3) return <Pill tone="paid" title={words.by(day(date))} />;
  return <Pill tone="partPaid" title={words.soon(days)} />;
}
