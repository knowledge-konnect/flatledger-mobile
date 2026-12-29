import { router } from 'expo-router';
import { PlusIcon } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getExpenses } from '@/api/expenses';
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
  const { data, failed, load } = useLoad(useCallback(() => getExpenses(month), [month]));
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen
      inTabs
      header={
        <TopBar tab title={words.title}>
          <MonthSwitcher at={data} onChange={setMonth} />
        </TopBar>
      }
    >
      <View style={styles.row}>
        <Text>
          <Text size="amount">{rupees(data.total)}</Text>
          {words.spent}
        </Text>
        <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/expense/edit')} />
      </View>
      <MoneyList
        empty={words.empty}
        items={data.expenses.map(({ id, type, note, date, amount }) => ({ id, title: text.expenseTypes[type], note: [day(date), note].filter(Boolean).join(', '), amount }))}
        onPress={(id) => router.push(`/expense/edit?id=${encodeURIComponent(id)}&month=${data.month}`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
});
