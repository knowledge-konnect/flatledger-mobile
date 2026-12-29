import { router, useLocalSearchParams } from 'expo-router';
import { XIcon } from 'phosphor-react-native';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { getReceipt, type Receipt, undoPayment } from '@/api/payments';
import { BigStamp } from '@/components/BigStamp';
import { Button } from '@/components/Button';
import { ConfirmButton } from '@/components/ConfirmButton';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { text } from '@/en';
import { day, monthYear, rupees } from '@/format';
import { colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.receipt;

function message({ kind, society, flat, amount, date, method, stillToPay }: Receipt, name: string) {
  return words.message({ reason: kind === 'maintenance' ? '' : text.kinds[kind].toLowerCase(), society, name, flat: flat.number, amount: rupees(amount), date: day(date), method: text.paidBy[method], left: stillToPay && kind === 'maintenance' ? rupees(stillToPay) : '' });
}

export default function ReceiptScreen() {
  const { id, saved } = useLocalSearchParams<{ id: string; saved?: string }>();
  const { data: receipt, failed, load } = useLoad(useCallback(() => getReceipt(id), [id]));
  if (!receipt || failed) return <Loading failed={failed} retry={load} />;

  const { flat, kind } = receipt;
  const isIncome = kind !== 'maintenance';
  const stillToPay = isIncome ? 0 : receipt.stillToPay;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/payments'));
  const undo = () => undoPayment(id).then(() => (saved ? router.replace(isIncome ? '/income/new' : `/pay/${flat.id}`) : close()));

  return (
    <Screen
      header={
        <View style={styles.top}>
          <IconButton icon={XIcon} label={text.close} onPress={close} />
          {saved && <Button title={words.undo} kind="link" onPress={undo} />}
        </View>
      }
      footer={
        <View style={{ gap: space.m }}>
          <WhatsAppButton title={words.send} flat={flat} message={(name) => message(receipt, name)} />
          {saved ? <Button title={words.done} kind="outline" onPress={close} /> : <ConfirmButton title={words.remove} question={isIncome ? words.sureIncome : words.sure(flat.number, rupees(receipt.amount))} onConfirm={undo} />}
        </View>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <Text size="title" accessibilityRole="header">
          {saved ? words.saved : words.title}
        </Text>
        <Text color={colors.muted}>{isIncome ? text.kinds[kind] : stillToPay ? words.stillToPay(rupees(stillToPay)) : words.allClear(flat.number)}</Text>
      </View>
      <View style={styles.paper}>
        <Text size="heading">{receipt.society}</Text>
        <Text size="small" color={colors.muted}>
          {day(receipt.date)}
        </Text>
        <View style={styles.line} />
        <Text size="heading">{text.flat(flat.number)}</Text>
        <Text color={colors.muted}>{[flat.owner, words.paid(text.paidBy[receipt.method])].filter(Boolean).join(', ')}</Text>
        {receipt.monthAmount > 0 && <Line name={isIncome ? text.kinds[kind] : monthYear(receipt.month)} amount={receipt.monthAmount} />}
        {receipt.oldDues > 0 && <Line name={words.oldDues} amount={receipt.oldDues} />}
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
