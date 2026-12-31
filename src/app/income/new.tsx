import { useState } from 'react';
import { getFlats } from '@/api/flats';
import { type IncomeType, incomeTypes, saveIncome } from '@/api/income';
import { getMethods } from '@/api/payments';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { Question } from '@/components/Question';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { useLoad } from '@/useLoad';
import { useSavePayment } from '@/useSavePayment';

const words = text.newIncome;
const types = incomeTypes.map((value) => ({ value, title: text.kinds[value] }));
const getChoices = () => Promise.all([getFlats(), getMethods()]);

export default function NewIncome() {
  const { data, failed, load } = useLoad(getChoices);
  const [amount, setAmount] = useState<number | null>(null);
  const [type, setType] = useState<IncomeType>();
  const [typedFlat, setTypedFlat] = useState('');
  const [chosen, setChosen] = useState<string>(); // the first way until changed
  const [date, setDate] = useState(today);
  const [tried, setTried] = useState(false);
  const flatNumber = typedFlat.trim().toUpperCase();
  const flat = data?.[0].find((one) => one.number === flatNumber)?.id;
  const known = !flatNumber || !!flat;
  const method = chosen ?? data?.[1][0]?.code ?? '';
  const { saving, send, question, clear } = useSavePayment((key, allowDuplicate) => saveIncome({ amount: amount ?? 0, type: type!, flat, method, date }, key, allowDuplicate));
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  function save() {
    setTried(true);
    if (amount && type && known) send();
  }

  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={text.save} disabled={!amount || !type} onPress={save} />}>
      <LeaveGuard when={(amount !== null || typedFlat !== '') && !saving.busy} />
      <AmountInput label={text.pay.amount} value={amount} onChange={setAmount} />
      <Choices label={words.type} options={types} value={type} onChange={setType} />
      <Field label={words.flat} placeholder={words.flatExample} hint={words.noFlatHint} value={typedFlat} onChangeText={setTypedFlat} maxLength={10} autoCapitalize="characters" error={tried && !known ? words.noFlat(flatNumber) : undefined} />
      <Choices label={text.pay.method} options={data[1].map(({ code, name }) => ({ value: code, title: name }))} value={method} onChange={setChosen} />
      <DayPicker label={text.pay.date} value={date} onChange={setDate} />
      <Question title={text.pay.sameTitle} body={question} yes={text.pay.yesAgain} onYes={() => send(true)} close={clear} />
    </Screen>
  );
}
