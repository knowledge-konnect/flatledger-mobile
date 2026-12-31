import { router } from 'expo-router';
import { PlusIcon } from '@/icons';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getIncome } from '@/api/income';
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

const words = text.income;

export default function Income() {
  const [month, setMonth] = useState<string>(); // this month when empty
  const { data, failed, load, pull } = useLoad(useCallback(() => getIncome(month), [month]));
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen
      pull={pull}
      header={
        <TopBar title={words.title}>
          <MonthSwitcher at={data} onChange={setMonth} />
        </TopBar>
      }
    >
      <View style={styles.row}>
        <Text style={{ flex: 1 }}>
          <Text size="amount">{rupees(data.total)}</Text>
          {words.received}
        </Text>
        {canEdit() && <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/income/new')} />}
      </View>
      <MoneyList
        empty={words.empty}
        items={data.income.map(({ id, type, flatNumber, date, amount }) => ({ id, title: text.kinds[type], note: [flatNumber && text.flat(flatNumber), day(date)].filter(Boolean).join(', '), amount }))}
        onPress={(id) => router.push(`/receipt/${id}`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
