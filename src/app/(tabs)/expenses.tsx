import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getExpenses, getExpenseTypes, getSpentBefore, notAddedYet, totalByType } from '@/api/expenses';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Empty } from '@/components/Empty';
import { LinkRow } from '@/components/LinkRow';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { Screen } from '@/components/Screen';
import { SpendBars } from '@/components/SpendBars';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { typeIcon } from '@/components/typeIcon';
import { text } from '@/en';
import { day, monthName, rupees } from '@/format';
import { ArrowCounterClockwiseIcon, PlusIcon } from '@/icons';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useMonth } from '@/useMonth';

const words = text.expenses;

export default function Expenses() {
  const [month, setMonth] = useMonth();
  const { data, failed, load, pull } = useLoad(useCallback(() => Promise.all([getExpenses(month), getExpenseTypes(), getSpentBefore(month)]), [month]), month ? undefined : 'expenses2'); // another name when the page needs other data than the saved one has
  if (!data || failed) return <Loading shape="list" failed={failed} retry={load} />;
  const [spent, types, before] = data;
  const days = [...new Set(spent.expenses.map(({ date }) => date))];
  const spentOn = totalByType(spent.expenses, types);
  const again = canEdit() && !spent.later && before ? notAddedYet(before.expenses, spent.expenses) : [];
  return (
    <Screen
      inTabs
      pull={pull}
      header={
        <TopBar tab title={words.title}>
          <MonthSwitcher at={spent} onChange={setMonth} />
        </TopBar>
      }
    >
      <View style={styles.row}>
        <View>
          <Text>
            <Text size="amount">{rupees(spent.total)}</Text>
            {words.spent}
          </Text>
          {before && (
            <Text size="small" color={colors.muted}>
              {text.home.spentBefore(rupees(before.total), monthName(before.month))}
            </Text>
          )}
        </View>
        {canEdit() && spent.expenses.length > 0 && <Button title={words.add} icon={PlusIcon} kind="add" onPress={() => router.push('/expense/edit')} />}
      </View>
      {spent.expenses.length === 0 && (
        <Empty picture={require('../../../assets/pictures/money-went.png')} title={words.empty}>
          {canEdit() && <Button title={words.addFirst} icon={PlusIcon} onPress={() => router.push('/expense/edit')} />}
        </Empty>
      )}
      {again.length > 0 && <LinkRow title={text.sameExpenses.title} note={text.sameExpenses.count(again.length)} icon={ArrowCounterClockwiseIcon} href="/expense/again" />}
      {spentOn.length > 1 && (
        <Card>
          <Text size="strong" accessibilityRole="header">
            {words.spentOn}
          </Text>
          <SpendBars items={spentOn} />
        </Card>
      )}
      {days.map((date) => (
        <View key={date} style={{ gap: space.s }}>
          <Text size="small" color={colors.muted} accessibilityRole="header">
            {day(date)}
          </Text>
          <MoneyList
            items={spent.expenses.filter((one) => one.date === date).map(({ id, type, vendor, note, amount }) => ({ id, icon: typeIcon(type), title: types.find((one) => one.code === type)?.name ?? type, note: [vendor, note].filter(Boolean).join(', '), amount }))}
            onPress={canEdit() ? (id) => router.push(`/expense/edit?id=${id}&month=${spent.month}`) : undefined}
          />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
});
