import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getExpenses, getExpenseTypes, totalByType } from '@/api/expenses';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Empty } from '@/components/Empty';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { Screen } from '@/components/Screen';
import { SpendBars } from '@/components/SpendBars';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { typeIcon } from '@/components/typeIcon';
import { text } from '@/en';
import { day, rupees } from '@/format';
import { PlusIcon } from '@/icons';
import { useLoad } from '@/useLoad';

const words = text.expenses;

export default function Expenses() {
  const [month, setMonth] = useState<string>(); // this month when empty
  const { data, failed, load, pull } = useLoad(useCallback(() => Promise.all([getExpenses(month), getExpenseTypes()]), [month]), month ? undefined : 'expenses');
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const [spent, types] = data;
  const spentOn = totalByType(spent.expenses, types);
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
        {canEdit() && spent.expenses.length > 0 && <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/expense/edit')} />}
      </View>
      {spent.expenses.length === 0 && (
        <Empty picture={require('../../../assets/pictures/money-went.png')} title={words.empty}>
          {canEdit() && <Button title={words.addFirst} icon={PlusIcon} onPress={() => router.push('/expense/edit')} />}
        </Empty>
      )}
      {spentOn.length > 1 && (
        <>
          <Card>
            <Text size="strong" accessibilityRole="header">
              {words.spentOn}
            </Text>
            <SpendBars items={spentOn} />
          </Card>
          <Text size="strong" accessibilityRole="header">
            {words.all}
          </Text>
        </>
      )}
      <MoneyList
        items={spent.expenses.map(({ id, type, vendor, note, date, amount }) => ({ id, icon: typeIcon(type), title: types.find((one) => one.code === type)?.name ?? type, note: [day(date), vendor, note].filter(Boolean).join(', '), amount }))}
        onPress={canEdit() ? (id) => router.push(`/expense/edit?id=${id}&month=${spent.month}`) : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
});
