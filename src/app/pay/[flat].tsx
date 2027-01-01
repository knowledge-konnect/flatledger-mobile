import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { getFlat } from '@/api/flats';
import { getMethods, savePayment } from '@/api/payments';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { Question } from '@/components/Question';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { monthName, rupees } from '@/format';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useSavePayment } from '@/useSavePayment';

const words = text.pay;

export default function Pay() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load } = useLoad(useCallback(() => Promise.all([getFlat(id), getMethods()]), [id]));
  const [typed, setTyped] = useState<number | null>(); // full amount until changed
  const [chosen, setChosen] = useState<string>(); // the first way until changed
  const [date, setDate] = useState(today);
  const amount = typed === undefined ? (data?.[0].toPay || null) : typed;
  const method = chosen ?? data?.[1][0]?.code ?? '';
  const [extra, setExtra] = useState(''); // asks before an advance is saved
  const { saving, send, question, clear } = useSavePayment((key, allowDuplicate) => savePayment({ flat: id, amount: amount ?? 0, date, method }, key, allowDuplicate));
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const [{ flat, toPay, oldDues, month }, methods] = data;
  const thisMonth = toPay - oldDues;

  const more = Math.max(0, (amount ?? 0) - toPay);
  const save = () => (more ? setExtra(words.askExtra(rupees(more))) : send());

  return (
    <Screen header={<TopBar title={[text.flat(flat.number), flat.owner].filter(Boolean).join(', ')} />} footer={<SaveFooter saving={saving} title={words.save} missing={!amount && text.needAmount} onPress={save} />}>
      <LeaveGuard when={typed !== undefined && !saving.busy} />
      <Text color={colors.muted}>{[thisMonth > 0 && words.forMonth(rupees(thisMonth), monthName(month)), oldDues > 0 && words.forOldDues(rupees(oldDues))].filter(Boolean).join(' + ') || text.flatDetails.noDues}</Text>
      <View style={{ gap: space.s }}>
        <AmountInput label={words.amount} value={amount} onChange={setTyped} />
        <Text size="small" color={colors.muted} accessibilityLiveRegion="polite">
          {!amount ? words.nothing : more ? words.extra(rupees(more)) : amount < toPay ? words.leaves(rupees(toPay - amount)) : words.full}
        </Text>
      </View>
      <Choices label={words.method} options={methods.map(({ code, name }) => ({ value: code, title: name }))} value={method} onChange={setChosen} />
      <DayPicker label={words.date} value={date} onChange={setDate} />
      <Question title={words.extraTitle} body={extra} yes={words.yes} onYes={() => (setExtra(''), send())} close={() => setExtra('')} />
      <Question title={words.sameTitle} body={question} yes={words.yesAgain} onYes={() => send(true)} close={clear} />
    </Screen>
  );
}
