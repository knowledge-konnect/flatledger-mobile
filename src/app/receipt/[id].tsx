import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import type { IncomeType } from '@/api/income';
import { getReceipt, type Receipt, undoPayment } from '@/api/payments';
import { BigStamp } from '@/components/BigStamp';
import { Button } from '@/components/Button';
import { ConfirmButton } from '@/components/ConfirmButton';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { NextFlat } from '@/components/NextFlat';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { text } from '@/en';
import { day, monthYear, paidBy, rupees } from '@/format';
import { XIcon } from '@/icons';
import { colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.receipt;

function message({ kind, society, flat, amount, date, method, stillToPay }: Receipt, name: string) {
  return words.message({ reason: kind === 'maintenance' ? '' : text.kinds[kind].toLowerCase(), society, name, flat: flat?.number ?? '', amount: rupees(amount), date: day(date), method: paidBy(method), left: stillToPay && kind === 'maintenance' ? rupees(stillToPay) : '' });
}

export default function ReceiptScreen() {
  const { id, saved, month } = useLocalSearchParams<{ id: string; saved?: string; month?: string }>();
  const { data: receipt, failed, load } = useLoad(useCallback(() => getReceipt(id), [id]));
  const undoing = useSave();
  if (!receipt || failed) return <Loading failed={failed} retry={load} />;

  const { flat, kind } = receipt;
  const isIncome = kind !== 'maintenance';
  const stillToPay = isIncome ? 0 : receipt.stillToPay;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/payments'));
  const undo = () => undoing.run(() => undoPayment(id), () => (saved ? router.replace(flat && !isIncome ? `/pay/${flat.id}?month=${month ?? ''}` : '/income/new') : close()));

  return (
    <Screen
      header={
        <View style={styles.top}>
          <IconButton icon={XIcon} label={text.close} onPress={close} />
          {saved && <Button title={words.undo} kind="link" busy={undoing.busy} onPress={undo} />}
        </View>
      }
      footer={
        <View style={{ gap: space.m }}>
          {undoing.problem !== '' && (
            <Text color={colors.red} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
              {undoing.problem}
            </Text>
          )}
          {flat && <WhatsAppButton title={words.send} flat={flat} message={(name) => message(receipt, name)} />}
          {saved && flat && !isIncome && <NextFlat after={flat.id} month={month || receipt.bills[receipt.bills.length - 1]?.month} />}
          {saved ? <Button title={words.done} kind="link" onPress={close} /> : canEdit() && <ConfirmButton title={isIncome ? words.removeIncome : words.remove} question={flat && !isIncome ? words.sure(flat.number, rupees(receipt.amount)) : words.sureIncome} date={receipt.date} onConfirm={undo} />}
        </View>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <Text size="title" accessibilityRole="header">
          {saved ? words.saved : words.title}
        </Text>
        <Text color={colors.muted}>{isIncome ? text.kinds[kind] : stillToPay ? words.stillToPay(rupees(stillToPay)) : words.allClear(flat?.number ?? '')}</Text>
      </View>
      <View style={styles.paper}>
        <Text size="heading">{receipt.society}</Text>
        <Text size="small" color={colors.muted}>
          {day(receipt.date)}
        </Text>
        <View style={styles.line} />
        <Text size="heading">{flat ? text.flat(flat.number) : text.kinds[kind as IncomeType]}</Text>
        <Text color={colors.muted}>{[flat?.owner, words.paid(paidBy(receipt.method))].filter(Boolean).join(', ')}</Text>
        {isIncome && <Line name={text.kinds[kind]} amount={receipt.amount} />}
        {receipt.oldDues > 0 && <Line name={words.oldDues} amount={receipt.oldDues} />}
        {receipt.bills.map((bill) => (
          <Line key={bill.month} name={monthYear(bill.month)} amount={bill.amount} />
        ))}
        {receipt.advance > 0 && !isIncome && <Line name={words.advance} amount={receipt.advance} />}
        <View style={styles.line} />
        <View style={styles.row}>
          <Text size="strong">{words.total}</Text>
          <Text size="title">{rupees(receipt.amount)}</Text>
        </View>
        <View style={styles.stamp}>
          <BigStamp word={stillToPay ? words.received : text.stamp} society={receipt.society} date={receipt.date} land={!!saved} />
        </View>
      </View>
    </Screen>
  );
}

function Line({ name, amount }: { name: string; amount: number }) {
  return (
    <View style={styles.row}>
      <Text>{name}</Text>
      <Text size="strong">{rupees(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  paper: { padding: space.l, borderWidth: 2, borderColor: colors.text, borderRadius: radius.m, backgroundColor: colors.card },
  line: { marginVertical: space.m, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: colors.text },
  row: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m },
  stamp: { alignItems: 'center', paddingTop: space.s },
});
