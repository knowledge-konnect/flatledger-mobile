import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { type Expense, expenseTypes, getExpenses, removeExpense, saveExpense } from '@/api/expenses';
import { AmountInput } from '@/components/AmountInput';
import { Choices } from '@/components/Choices';
import { ConfirmButton } from '@/components/ConfirmButton';
import { DayPicker } from '@/components/DayPicker';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { showToast } from '@/toast';
import { reloadScreen, useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.editExpense;
const types = expenseTypes.map((value) => ({ value, title: text.expenseTypes[value] }));

// Adds an expense, or changes one when the address has an id
export default function EditExpense() {
  const { id = '', month } = useLocalSearchParams<{ id?: string; month?: string }>();
  const { data, failed, load } = useLoad(useCallback(() => getExpenses(month), [month]));
  const [changes, setChanges] = useState<Partial<Expense>>({});
  const saving = useSave();
  if (!data || failed) return <Loading failed={failed} retry={load} />;

  const old = data.expenses.find((one) => one.id === id);
  const expense = { type: undefined, id: '', note: '', date: today(), amount: 0, ...old, ...changes };
  const { type, amount } = expense;
  const change = (values: Partial<Expense>) => setChanges({ ...changes, ...values });
  const close = () => (router.canGoBack() ? router.back() : router.replace('/expenses'));
  const save = () => type && saving.run(() => saveExpense({ ...expense, type, note: expense.note.trim() }), () => (showToast(text.saved), close()));

  const removed = () => {
    showToast(text.removed, () => old && saveExpense({ ...old, id: '' }).then(reloadScreen, () => showToast(text.saveFailed)));
    close();
  };

  return (
    <Screen header={<TopBar title={id ? words.change : words.add} />} footer={<SaveFooter saving={saving} title={text.save} disabled={!type || !amount} onPress={save} />}>
      <LeaveGuard when={Object.keys(changes).length > 0 && !saving.busy} />
      <AmountInput label={words.amount} value={amount || null} onChange={(value) => change({ amount: value ?? 0 })} />
      <Choices label={words.type} options={types} value={type} onChange={(value) => change({ type: value })} />
      <Field label={words.note} placeholder={words.noteExample} value={expense.note} onChangeText={(note) => change({ note })} maxLength={200} />
      <DayPicker label={words.date} value={expense.date} onChange={(date) => change({ date })} />
      {id !== '' && <ConfirmButton title={words.remove} question={words.sure} onConfirm={() => saving.run(() => removeExpense(id), removed)} />}
    </Screen>
  );
}
