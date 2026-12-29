import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { getFlat } from '@/api/flats';
import { type Method, savePayment } from '@/api/payments';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { monthName, rupees } from '@/format';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.pay;
const methods = (['upi', 'cash', 'bank_transfer'] as Method[]).map((value) => ({ value, title: text.method[value] }));

export default function Pay() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load } = useLoad(useCallback(() => getFlat(id), [id]));
  const [typed, setTyped] = useState<number | null>(); // full amount until changed
  const [method, setMethod] = useState<Method>('upi');
  const [date, setDate] = useState(today);
  const [key] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const saving = useSave();
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const { flat, toPay, oldDues, month } = data;
  const amount = typed === undefined ? toPay : typed;
  const tooMuch = (amount ?? 0) > toPay;
  const thisMonth = toPay - oldDues;

  const save = () => amount && saving.run(() => savePayment({ flat: id, amount, date, method }, key), (receipt) => router.replace(`/receipt/${encodeURIComponent(receipt)}?saved=yes`));

  return (
    <Screen header={<TopBar title={[text.flat(flat.number), flat.owner].filter(Boolean).join(', ')} />} footer={<SaveFooter saving={saving} title={words.save} disabled={!amount || tooMuch} onPress={save} />}>
      <LeaveGuard when={typed !== undefined && !saving.busy} />
      <Text color={colors.muted}>{[thisMonth > 0 && words.forMonth(rupees(thisMonth), monthName(month)), oldDues > 0 && words.forOldDues(rupees(oldDues))].filter(Boolean).join(' + ')}</Text>
      <View style={{ gap: space.s }}>
        <AmountInput label={words.amount} value={amount} onChange={setTyped} />
        <Text size="small" color={tooMuch ? colors.red : colors.muted} accessibilityLiveRegion="polite">
          {tooMuch ? words.tooMuch(rupees(toPay)) : amount && amount < toPay ? words.leaves(rupees(toPay - amount)) : words.full}
        </Text>
      </View>
      <Choices label={words.method} options={methods} value={method} onChange={setMethod} />
      <DayPicker label={words.date} value={date} onChange={setDate} />
    </Screen>
  );
}
