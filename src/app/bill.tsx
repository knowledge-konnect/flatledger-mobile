import { useState } from 'react';
import { type Bill, getBill, saveBill } from '@/api/society';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { dueDays } from '@/setup/AmountStep';
import { colors } from '@/theme';
import { savedAndBack } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.bill;

export default function MonthlyBill() {
  const { data, failed, load } = useLoad(getBill);
  const [changes, setChanges] = useState<Partial<Bill>>({});
  const saving = useSave();
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const bill = { ...data, ...changes };
  const days = [...new Set([...dueDays, data.dueDay])].sort((a, b) => a - b); // the website allows any day up to 28
  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={text.save} missing={!bill.amount && text.needAmount} onPress={() => saving.run(() => saveBill(bill), savedAndBack)} />}>
      <LeaveGuard when={Object.keys(changes).length > 0 && !saving.busy} />
      <AmountInput label={words.title} value={bill.amount || null} onChange={(amount) => setChanges({ ...changes, amount: amount ?? 0 })} />
      <Text color={colors.muted}>{words.note}</Text>
      <Choices label={text.setup.amount.dueDay} options={days.map((day) => ({ value: day, title: text.nth(day) }))} value={bill.dueDay} onChange={(dueDay) => setChanges({ ...changes, dueDay })} />
    </Screen>
  );
}
