import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { getMethods, type ManySaved, savePayments, undoPayments } from '@/api/payments';
import { Button } from '@/components/Button';
import { Choices } from '@/components/Choices';
import { DayPicker } from '@/components/DayPicker';
import { FlatNumber } from '@/components/FlatNumber';
import { IconButton } from '@/components/IconButton';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { Question } from '@/components/Question';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { matches, SearchBox } from '@/components/SearchBox';
import { SendList } from '@/components/SendList';
import { Text } from '@/components/Text';
import { TickRow } from '@/components/TickRow';
import { TopBar } from '@/components/TopBar';
import { today } from '@/dates';
import { text } from '@/en';
import { day, paidBy, rupees } from '@/format';
import { CheckIcon, XIcon } from '@/icons';
import { box, colors, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';
import { useSavePayment } from '@/useSavePayment';

const words = text.payMany;

const close = () => (router.canGoBack() ? router.back() : router.replace('/payments'));
const noteOf = ({ paid, oldDues }: MonthFlat) => (oldDues > 0 ? text.payments.oldDuesShort(rupees(oldDues)) : paid > 0 ? text.payments.paidSoFar(rupees(paid)) : undefined);

// Many flats that paid on the same day in the same way
export default function PayMany() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const { data, failed, load } = useLoad(useCallback(() => Promise.all([getMaintenance(month), getMethods()]), [month]));
  const [amounts, setAmounts] = useState<Record<string, number | null | undefined>>({}); // of the ticked flats
  const [chosen, setChosen] = useState<string>(); // the first way until changed
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState<ManySaved>();
  const method = chosen ?? data?.[1][0]?.code ?? '';
  const flats = data?.[0].flats.filter((flat) => flat.toPay > 0) ?? [];
  const ticked = flats.filter((flat) => amounts[flat.id] !== undefined);
  const { saving, send, question, clear } = useSavePayment(
    (key, allowDuplicate) => savePayments({ flats: ticked.map(({ id }) => ({ id, amount: amounts[id] ?? 0 })), date, method }, key, allowDuplicate),
    (done) => (setSaved(done), saving.clear()),
  );
  if (!data || failed) return <Loading shape="form" failed={failed} retry={load} />;

  const [{ society }, methods] = data;
  const methodName = methods.find(({ code }) => code === method)?.name ?? '';
  if (saved) return <Saved flats={data[0].flats.filter(({ id }) => saved[id])} done={saved} society={society} date={date} method={paidBy(methodName)} undone={() => (setSaved(undefined), load())} />;

  const total = ticked.reduce((sum, { id }) => sum + (amounts[id] ?? 0), 0);
  const all = ticked.length === flats.length;
  const missing = !ticked.length ? words.nobody : ticked.some(({ id }) => !amounts[id]) && text.needAmount;

  return (
    <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={words.save(ticked.length, rupees(total))} missing={missing} onPress={() => send()} />}>
      <LeaveGuard when={ticked.length > 0 && !saving.busy} />
      <Choices label={text.pay.method} options={methods.map(({ code, name }) => ({ value: code, title: name }))} value={method} onChange={setChosen} />
      <DayPicker label={text.pay.date} value={date} onChange={setDate} />
      <View style={{ gap: space.s }}>
        <View style={styles.head}>
          <Text size="strong">{words.who}</Text>
          {!search && <Button title={all ? words.none : words.all} kind="link" onPress={() => setAmounts(all ? {} : Object.fromEntries(flats.map(({ id, toPay }) => [id, amounts[id] ?? toPay])))} />}
        </View>
        {flats.length > 12 && <SearchBox value={search} onChange={setSearch} />}
        <View style={styles.list}>
          {flats
            .filter((flat) => matches(search, flat.number, flat.owner))
            .map((flat) => (
              <TickRow
                key={flat.id}
                start={<FlatNumber number={flat.number} />}
                title={flat.owner || text.payments.noName}
                label={text.flat(flat.number)}
                note={noteOf(flat)}
                amount={flat.toPay}
                value={amounts[flat.id]}
                onChange={(value) => setAmounts({ ...amounts, [flat.id]: value })}
              />
            ))}
        </View>
      </View>
      <Question title={text.pay.sameTitle} body={question} yes={words.yesAgain} onYes={() => send(true)} close={clear} />
    </Screen>
  );
}

type SavedProps = { flats: MonthFlat[]; done: ManySaved; society: string; date: string; method: string; undone: () => void };

function Saved({ flats, done, society, date, method, undone }: SavedProps) {
  const undoing = useSave();
  const undo = () => undoing.run(() => undoPayments(flats.map(({ id }) => done[id].receipt)), undone);
  const total = flats.reduce((sum, { id }) => sum + done[id].amount, 0);
  const message = ({ id, number }: MonthFlat) => (name: string) =>
    text.receipt.message({ reason: '', society, name, flat: number, amount: rupees(done[id].amount), date: day(date), method, left: done[id].left ? rupees(done[id].left) : '' });
  return (
    <Screen
      header={
        <View style={styles.top}>
          <IconButton icon={XIcon} label={text.close} onPress={close} />
          <Button title={text.undo} kind="link" busy={undoing.busy} onPress={undo} />
        </View>
      }
      footer={<Button title={text.receipt.done} onPress={close} />}
    >
      <View style={{ alignItems: 'center', gap: space.xs }}>
        <View style={styles.tick}>
          <CheckIcon size={32} color={colors.goldInk} weight="bold" />
        </View>
        <Text size="title" accessibilityRole="header">
          {words.saved(flats.length)}
        </Text>
        <Text color={colors.muted}>{words.savedNote(rupees(total), method, day(date))}</Text>
        {undoing.problem !== '' && (
          <Text color={colors.red} accessibilityLiveRegion="polite">
            {undoing.problem}
          </Text>
        )}
      </View>
      <View style={{ gap: space.s }}>
        <Text size="strong">{words.receipts}</Text>
        <SendList flats={flats} amount={({ id }) => done[id].amount} message={message} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  list: { ...box, overflow: 'hidden' },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  tick: { width: 64, height: 64, marginBottom: space.s, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: colors.gold },
});
