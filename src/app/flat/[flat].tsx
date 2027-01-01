import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getFlat } from '@/api/flats';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay, rupees } from '@/format';
import { CaretRightIcon, PencilSimpleIcon, PhoneIcon, ScrollIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.flatDetails;
const latest = 3;

export default function FlatScreen() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load, pull } = useLoad(useCallback(() => getFlat(id), [id]));
  const [all, setAll] = useState(false); // all payments, or the latest
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const { flat, toPay, oldDues, advance, payments } = data;

  const person = (role: string, name: string, phone: string) => (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text size="small" color={colors.muted}>
          {role}
        </Text>
        <Text size="strong">{name || words.noName}</Text>
        {phone !== '' && <Text color={colors.muted}>{phone}</Text>}
      </View>
      {phone !== '' && <IconButton icon={PhoneIcon} label={words.call(role)} color={colors.green} onPress={() => Linking.openURL(`tel:${phone}`)} />}
    </View>
  );

  return (
    <Screen
      pull={pull}
      header={
        <TopBar title={text.flat(flat.number)}>
          {canEdit() && <Button title={text.edit} icon={PencilSimpleIcon} kind="small" onPress={() => router.push(`/flat/edit?id=${id}`)} />}
        </TopBar>
      }
      footer={canEdit() && <Button title={words.record} kind={toPay ? 'main' : 'outline'} onPress={() => router.push(`/pay/${id}`)} />}
    >
      <Card>
        <Text color={colors.muted}>{toPay ? words.toPay : words.noDues}</Text>
        <Text size="hero">{rupees(toPay)}</Text>
        {oldDues > 0 && <Pill tone="due" title={text.payments.oldDues(rupees(oldDues))} />}
        {advance > 0 && <Pill tone="paid" title={text.payments.advance(rupees(advance))} />}
      </Card>
      <Card>
        {person(words.owner, flat.owner, flat.phone)}
        {flat.lives === 'tenant' && person(words.tenant, flat.tenant, flat.tenantPhone)}
        {flat.lives === 'empty' && <Text color={colors.muted}>{words.empty}</Text>}
        <Text color={colors.muted}>{words.monthly(rupees(flat.amount))}</Text>
      </Card>
      <Card>
        <Text size="strong" accessibilityRole="header">
          {words.payments}
        </Text>
        {payments.length === 0 && <Text color={colors.muted}>{words.noPayments}</Text>}
        {(all ? payments : payments.slice(0, latest)).map((payment) => (
          <Pressable key={payment.id} accessibilityRole="button" onPress={() => router.push(`/receipt/${payment.id}`)} style={({ pressed }) => [styles.row, styles.payment, pressed && { opacity: 0.6 }]}>
            <View style={{ flex: 1 }}>
              <Text size="strong">{rupees(payment.amount)}</Text>
              <Text size="small" color={colors.muted}>
                {`${fullDay(payment.date)}, ${payment.method}`}
              </Text>
            </View>
            <CaretRightIcon size={20} color={colors.muted} />
          </Pressable>
        ))}
        {!all && payments.length > latest && <Button title={words.showAll(payments.length)} kind="small" onPress={() => setAll(true)} />}
        <Button title={words.statement} icon={ScrollIcon} kind="small" onPress={() => router.push(`/statement/${id}`)} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  payment: { minHeight: 56, borderTopWidth: 1, borderColor: colors.border },
});
