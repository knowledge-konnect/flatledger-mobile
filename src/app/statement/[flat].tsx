import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { getStatement, type Statement, type StatementEntry } from '@/api/statement';
import { Card } from '@/components/Card';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { text } from '@/en';
import { fullDay, monthYear, paidBy, rupees, shortDay, shortMonth } from '@/format';
import { CalendarIcon, HandCoinsIcon, ScrollIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.statement;
const inMessage = 12; // a longer message is hard to read

const titleOf = ({ date, month, method, amount }: StatementEntry, name = monthYear) => (month ? words.bill(name(month)) : date ? words.paid(paidBy(method ?? '')) : amount > 0 ? words.oldBalance : words.paidExtra);
const afterOf = (toPay: number) => (toPay > 0 ? words.toPay(rupees(toPay)) : toPay < 0 ? words.extra(rupees(-toPay)) : words.nothing);

function message({ details: { flat, society }, entries }: Statement, name: string) {
  const shown = entries.slice(-inMessage);
  const before = entries[entries.length - inMessage - 1];
  const lines = shown.map((entry) => `${entry.method ? `${fullDay(entry.date!)}: ` : ''}${titleOf(entry)}, ${rupees(Math.abs(entry.amount))}`);
  return words.message({ name, flat: flat.number, society, lines: [before && words.before(afterOf(before.toPay)), ...lines].filter(Boolean).join('\n'), now: afterOf(entries[entries.length - 1]?.toPay ?? 0) });
}

export default function StatementScreen() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load, pull } = useLoad(useCallback(() => getStatement(id), [id]));
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const { details, entries } = data;
  const now = entries[entries.length - 1]?.toPay ?? 0;

  return (
    <Screen
      pull={pull}
      header={<TopBar title={words.title(details.flat.number)} />}
      footer={entries.length > 0 && <WhatsAppButton title={words.send} flat={details.flat} message={(name) => message(data, name)} />}
    >
      <Card>
        <Text color={colors.muted}>{[details.flat.owner, words.now].filter(Boolean).join(', ')}</Text>
        <Text size="title">{afterOf(now)}</Text>
      </Card>
      {entries.length === 0 && <Text color={colors.muted}>{words.empty}</Text>}
      <MoneyList
        items={entries
          .map((entry, i) => ({
            id: String(i),
            icon: entry.month ? CalendarIcon : entry.date ? HandCoinsIcon : ScrollIcon,
            title: titleOf(entry, shortMonth),
            note: entry.date ? `${shortDay(entry.date)} ${entry.date.slice(0, 4)}` : words.atStart,
            amount: Math.abs(entry.amount),
            green: entry.amount < 0,
            after: afterOf(entry.toPay),
          }))
          .reverse()}
      />
    </Screen>
  );
}
