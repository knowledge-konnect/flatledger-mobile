import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { type Expense, getExpenses, getNewExpense, removeExpense, saveExpense } from '@/api/expenses';
import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { ConfirmButton } from '@/components/ConfirmButton';
import { DayPicker } from '@/components/DayPicker';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { SideRow } from '@/components/SideRow';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { typeIcon } from '@/components/typeIcon';
import { TypePicker } from '@/components/TypePicker';
import { today } from '@/dates';
import { text } from '@/en';
import { rupees } from '@/format';
import { space } from '@/theme';
import { showToast } from '@/toast';
import { useDraft } from '@/useDraft';
import { reloadScreen, useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.editExpense;

// Adds an expense, or changes one when the address has an id
export default function EditExpense() {
  const { id = '', month } = useLocalSearchParams<{ id?: string; month?: string }>();
  const { data, failed, load } = useLoad(useCallback(() => Promise.all([getNewExpense(), id ? getExpenses(month) : undefined]), [id, month]));
  const { changes, change, forget, changed } = useDraft<Expense>(id ? undefined : 'newExpense');
  const saving = useSave();
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const [{ types, again }, shown] = data;
  const old = shown?.expenses.find((one) => one.id === id);
  const expense = { type: undefined, id: '', vendor: '', note: '', date: today(), amount: 0, ...old, ...changes };
  const { type, amount } = expense;
  const nameOf = (code: string) => types.find((one) => one.code === code)?.name ?? code;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/expenses'));
  const save = () => type && saving.run(() => saveExpense({ ...expense, type, note: expense.note.trim() }), () => (forget(), showToast(text.saved), close()), id ? text.saveFailed : words.noAnswer);

  const removed = () => {
    showToast(text.removed, () => old && saveExpense({ ...old, id: '' }).then(reloadScreen, () => showToast(text.saveFailed)));
    close();
  };

  return (
    <Screen header={<TopBar title={id ? words.change : words.add} />} footer={<SaveFooter saving={saving} title={text.save} missing={!amount ? text.needAmount : !type && text.needType} onPress={save} />}>
      <LeaveGuard when={changed && !saving.busy} onLeave={forget} />
      <AmountInput label={words.amount} value={amount || null} onChange={(value) => change({ amount: value ?? 0 })} autoFocus={!id && !amount} />
      {!id && !changed && again.length > 0 && (
        <View style={{ gap: space.s }}>
          <Text size="strong">{words.again}</Text>
          <SideRow>
            {again.slice(0, 3).map((one) => (
              <Button key={one.id} title={`${(one.note || one.vendor || nameOf(one.type)).slice(0, 30)}, ${rupees(one.amount)}`} icon={typeIcon(one.type)} kind="small" onPress={() => change({ type: one.type, vendor: one.vendor, note: one.note, amount: one.amount })} />
            ))}
          </SideRow>
        </View>
      )}
      <TypePicker label={words.type} types={types} value={type} onChange={(code) => change({ type: code })} />
      <Field label={words.note} placeholder={words.noteExample} value={expense.note} onChangeText={(note) => change({ note })} maxLength={200} />
      <DayPicker label={words.date} value={expense.date} onChange={(date) => change({ date })} />
      {id !== '' && <ConfirmButton title={words.remove} question={words.sure} date={old?.date} onConfirm={() => saving.run(() => removeExpense(id), removed)} />}
    </Screen>
  );
}
