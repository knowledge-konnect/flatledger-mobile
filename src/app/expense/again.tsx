import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getNewExpense, saveExpenses } from '@/api/expenses';
import { DayPicker } from '@/components/DayPicker';
import { Empty } from '@/components/Empty';
import { IconBadge } from '@/components/IconBadge';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TickRow } from '@/components/TickRow';
import { TopBar } from '@/components/TopBar';
import { typeIcon } from '@/components/typeIcon';
import { today } from '@/dates';
import { text } from '@/en';
import { day, rupees } from '@/format';
import { box, space } from '@/theme';
import { showToast } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.sameExpenses;

// Last month's expenses that are not added this month yet, to save together
export default function SameExpenses() {
  const { data, failed, load } = useLoad(getNewExpense);
  const [amounts, setAmounts] = useState<Record<string, number | null | undefined>>({}); // of the ticked ones
  const [date, setDate] = useState(today);
  const saving = useSave();
  if (!data || failed) return <Loading shape="form" failed={failed} retry={load} />;

  const { types, again } = data;
  const ticked = again.filter(({ id }) => amounts[id] !== undefined);
  const total = ticked.reduce((sum, { id }) => sum + (amounts[id] ?? 0), 0);
  const missing = !ticked.length ? words.nothing : ticked.some(({ id }) => !amounts[id]) && text.needAmount;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/expenses'));
  const save = () => saving.run(() => saveExpenses(ticked.map((one) => ({ ...one, date, amount: amounts[one.id] ?? 0 }))), () => (showToast(text.saved), close()), text.editExpense.noAnswer);

  if (!again.length)
    return (
      <Screen header={<TopBar title={words.title} />}>
        <Empty picture={require('../../../assets/pictures/money-went.png')} title={words.empty} />
      </Screen>
    );
  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={words.save(ticked.length, rupees(total))} missing={missing} onPress={save} />}>
      <LeaveGuard when={ticked.length > 0 && !saving.busy} />
      <DayPicker label={text.editExpense.date} value={date} onChange={setDate} />
      <View style={{ gap: space.s }}>
        <Text>{words.body}</Text>
        <View style={styles.list}>
          {again.map((one) => {
            const type = types.find(({ code }) => code === one.type)?.name ?? one.type;
            return (
              <TickRow
                key={one.id}
                start={<IconBadge icon={typeIcon(one.type)} />}
                title={type}
                label={type}
                note={[one.vendor, one.note].filter(Boolean).join(', ') || day(one.date)}
                amount={one.amount}
                value={amounts[one.id]}
                onChange={(value) => setAmounts({ ...amounts, [one.id]: value })}
              />
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { ...box, overflow: 'hidden' } });
