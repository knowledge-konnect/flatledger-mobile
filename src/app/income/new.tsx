import { getFlats } from '@/api/flats';
import { incomeTypes, type NewIncome as Income, saveIncome } from '@/api/income';
import { getMethods } from '@/api/payments';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { FlatPicker } from '@/components/FlatPicker';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { Question } from '@/components/Question';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { useDraft } from '@/useDraft';
import { useLoad } from '@/useLoad';
import { openReceipt, useSavePayment } from '@/useSavePayment';

const words = text.newIncome;
const types = incomeTypes.map((value) => ({ value, title: text.kinds[value] }));
const getChoices = () => Promise.all([getFlats(), getMethods()]);

export default function NewIncome() {
  const { data, failed, load } = useLoad(getChoices);
  const { changes, change, forget, changed } = useDraft<Income>('newIncome');
  const { amount = 0, type, flat, date = today(), method = data?.[1][0]?.code ?? '' } = changes; // UPI until changed
  const { saving, send, question, clear } = useSavePayment(async (key, allowDuplicate) => {
    const receipt = await saveIncome({ amount, type: type!, flat, method, date }, key, allowDuplicate);
    forget();
    return receipt;
  }, openReceipt());
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const [flats, methods] = data;
  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={text.save} missing={!amount ? text.needAmount : !type && text.needType} onPress={() => send()} />}>
      <LeaveGuard when={changed && !saving.busy} onLeave={forget} />
      <AmountInput label={text.pay.amount} value={amount || null} onChange={(value) => change({ amount: value ?? 0 })} autoFocus={!amount} />
      <Choices label={words.type} options={types} value={type} onChange={(value) => change({ type: value })} />
      <FlatPicker label={words.flat} none={words.noFlat} flats={flats} value={flat} onChange={(id) => change({ flat: id })} />
      <Choices label={text.pay.method} options={methods.map(({ code, name }) => ({ value: code, title: name }))} value={method} onChange={(value) => change({ method: value })} />
      <DayPicker label={text.pay.date} value={date} onChange={(value) => change({ date: value })} />
      <Question title={text.pay.sameTitle} body={question} yes={text.pay.yesAgain} onYes={() => send(true)} close={clear} />
    </Screen>
  );
}
