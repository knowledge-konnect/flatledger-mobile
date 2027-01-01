import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { getCashBook } from '@/api/cashBook';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FilterPills } from '@/components/FilterPills';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { TotalRow } from '@/components/TotalRow';
import { typeIcon } from '@/components/typeIcon';
import { text } from '@/en';
import { rupees, shortDay } from '@/format';
import { HandCoinsIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.cashBook;
type Filter = keyof typeof words.filters;

export default function CashBookScreen() {
  const [month, setMonth] = useState<string>(); // this month when empty
  const [filter, setFilter] = useState<Filter>('all');
  const { data: book, failed, load, pull } = useLoad(useCallback(() => getCashBook(month), [month]));
  if (!book || failed) return <Loading failed={failed} retry={load} />;
  const entries = book.entries.filter(({ amount }) => filter === 'all' || (filter === 'came' ? amount > 0 : amount < 0));

  return (
    <Screen
      pull={pull}
      header={
        <TopBar title={words.title}>
          <MonthSwitcher at={book} onChange={setMonth} />
        </TopBar>
      }
    >
      <Card>
        <TotalRow name={text.report.start} value={rupees(book.start)} />
        <TotalRow name={text.graph.came} value={`+ ${rupees(book.came)}`} />
        <TotalRow name={text.graph.went} value={`− ${rupees(book.went)}`} />
        <TotalRow last name={text.report.left} value={rupees(book.left)} />
      </Card>
      <FilterPills options={(['all', 'came', 'went'] as const).map((value) => ({ value, title: words.filters[value] }))} value={filter} onChange={setFilter} />
      {entries.length === 0 && (
        <Text color={colors.muted} style={{ textAlign: 'center' }}>
          {words.empty}
        </Text>
      )}
      <MoneyList
        items={entries.map(({ date, title, note, type, amount, left }, i) => ({
          id: String(i),
          icon: type ? typeIcon(type) : HandCoinsIcon,
          title,
          note: [shortDay(date), note].filter(Boolean).join(', '),
          amount: Math.abs(amount),
          sign: amount > 0 ? '+' : '−',
          after: words.left(rupees(left)),
        }))}
      />
      <Button title={text.deletedEntries.title} kind="link" onPress={() => router.push('/deleted')} />
    </Screen>
  );
}
