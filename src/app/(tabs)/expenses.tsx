import { router } from 'expo-router';
import { PlusIcon } from '@/icons';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getExpenses, getExpenseTypes } from '@/api/expenses';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { day, rupees } from '@/format';
import { useLoad } from '@/useLoad';

const words = text.expenses;

export default function Expenses() {
  const [month, setMonth] = useState<string>(); // this month when empty
  const { data, failed, load, pull } = useLoad(useCallback(() => Promise.all([getExpenses(month), getExpenseTypes()]), [month]), month ? undefined : 'expenses');
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const [spent, types] = data;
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
        <Text>
          <Text size="amount">{rupees(spent.total)}</Text>
          {words.spent}
        </Text>
        {canEdit() && <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/expense/edit')} />}
      </View>
      <MoneyList
        empty={words.empty}
        items={spent.expenses.map(({ id, type, vendor, note, date, amount }) => ({ id, title: types.find((one) => one.code === type)?.name ?? type, note: [day(date), vendor, note].filter(Boolean).join(', '), amount }))}
        onPress={canEdit() ? (id) => router.push(`/expense/edit?id=${id}&month=${spent.month}`) : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
});
