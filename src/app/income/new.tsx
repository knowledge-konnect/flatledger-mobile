import { router } from 'expo-router';
import { useState } from 'react';
import { getFlats } from '@/api/flats';
import { type IncomeType, incomeTypes, saveIncome } from '@/api/income';
import type { Method } from '@/api/payments';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.newIncome;
const types = incomeTypes.map((value) => ({ value, title: text.kinds[value] }));
const methods = (['upi', 'cash', 'bank_transfer'] as Method[]).map((value) => ({ value, title: text.method[value] }));

export default function NewIncome() {
  const { data: flats, failed, load } = useLoad(getFlats);
  const [amount, setAmount] = useState<number | null>(null);
  const [type, setType] = useState<IncomeType>();
  const [typedFlat, setTypedFlat] = useState('');
  const [method, setMethod] = useState<Method>('upi');
  const [date, setDate] = useState(today);
  const [key] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [tried, setTried] = useState(false);
  const saving = useSave();
  if (!flats || failed) return <Loading failed={failed} retry={load} />;

  const flatNumber = typedFlat.trim().toUpperCase();
  const known = flats.some((flat) => flat.number === flatNumber);

  function save() {
    setTried(true);
    if (!amount || !type || !known) return;
    saving.run(() => saveIncome({ amount, type, flatNumber, method, date }, key), (receipt) => router.replace(`/receipt/${encodeURIComponent(receipt)}?saved=yes`));
  }

  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={text.save} disabled={!amount || !type || !flatNumber} onPress={save} />}>
      <LeaveGuard when={(amount !== null || typedFlat !== '') && !saving.busy} />
      <AmountInput label={text.pay.amount} value={amount} onChange={setAmount} />
      <Choices label={words.type} options={types} value={type} onChange={setType} />
      <Field label={words.flat} placeholder={words.flatExample} value={typedFlat} onChangeText={setTypedFlat} maxLength={10} autoCapitalize="characters" error={tried && !known ? words.noFlat(flatNumber) : undefined} />
      <Choices label={text.pay.method} options={methods} value={method} onChange={setMethod} />
      <DayPicker label={text.pay.date} value={date} onChange={setDate} />
    </Screen>
  );
}
