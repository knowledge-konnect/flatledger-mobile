import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { type FlatDetails, getFlat } from '@/api/flats';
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
import { openReceipt, useSavePayment } from '@/useSavePayment';

const words = text.pay;

// Amounts to pick: only the oldest month, up to the month that is being filled in, or all. A payment always clears the oldest first.
function offersOf({ unpaid }: FlatDetails) {
  let amount = 0;
  return unpaid.map(({ month, amount: one }, i) => {
    amount += one;
    const name = month ? monthName(month) : words.oldBalance;
    return { month, amount, title: `${!i ? name : i === unpaid.length - 1 ? words.all : words.upTo(name)}  ${rupees(amount)}` };
  });
}

export default function Pay() {
  const { flat: id, month: asked } = useLocalSearchParams<{ flat: string; month?: string }>(); // month: an earlier one that is being filled in
  const { data, failed, load } = useLoad(useCallback(() => Promise.all([getFlat(id), getMethods()]), [id]));
  const [typed, setTyped] = useState<number | null>(); // empty until changed, see suggested
  const [chosen, setChosen] = useState<string>(); // the first way until changed
  const [date, setDate] = useState(today);
  const offers = (data ? offersOf(data[0]) : []).filter((offer, i, list) => list.length < 4 || !i || i === list.length - 1 || offer.month === asked); // three at most
  // With more than one amount to choose from, only the month that was opened is filled in
  const suggested = offers.length > 1 ? offers.find((offer) => offer.month === asked)?.amount : data?.[0].toPay;
  const amount = typed === undefined ? suggested || null : typed;
  const method = chosen ?? data?.[1][0]?.code ?? '';
  const [extra, setExtra] = useState(''); // asks before an advance is saved
  const { saving, send, question, clear } = useSavePayment((key, allowDuplicate) => savePayment({ flat: id, amount: amount ?? 0, date, method }, key, allowDuplicate), openReceipt(asked));
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const [{ flat, toPay, unpaid }, methods] = data;

  const more = Math.max(0, (amount ?? 0) - toPay);
  const save = () => (more ? setExtra(words.askExtra(rupees(more))) : send());

  return (
    <Screen header={<TopBar title={[text.flat(flat.number), flat.owner].filter(Boolean).join(', ')} />} footer={<SaveFooter saving={saving} title={words.save} missing={!amount && text.needAmount} onPress={save} />}>
      <LeaveGuard when={typed !== undefined && !saving.busy} />
      {offers.length < 2 && <Text color={colors.muted}>{unpaid.map((one) => (one.month ? words.forMonth(rupees(one.amount), monthName(one.month)) : words.forOldDues(rupees(one.amount)))).join('') || text.flatDetails.noDues}</Text>}
      <View style={{ gap: space.s }}>
        <AmountInput label={words.amount} value={amount} onChange={setTyped} />
        {offers.length > 1 && <Choices options={offers.map((offer) => ({ value: offer.amount, title: offer.title }))} value={amount ?? undefined} onChange={setTyped} />}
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
