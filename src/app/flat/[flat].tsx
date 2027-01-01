import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { type FlatDetails, getFlat } from '@/api/flats';
import { ActionRow } from '@/components/ActionRow';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Loading } from '@/components/Loading';
import { MonthMarks } from '@/components/MonthMarks';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay, monthName, rupees } from '@/format';
import { CaretRightIcon, PencilSimpleIcon, PhoneIcon, ScrollIcon, WhatsappLogoIcon } from '@/icons';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { usePerson } from '@/usePerson';
import { openWhatsApp } from '@/whatsapp';

const words = text.flatDetails;
const latest = 3;
const contactOf = (data?: FlatDetails) => data?.flat ?? { owner: '', phone: '', tenant: '', tenantPhone: '' };

export default function FlatScreen() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load, pull } = useLoad(useCallback(() => getFlat(id), [id]));
  const call = usePerson(words.callWhom, contactOf(data), ({ phone }) => Linking.openURL(`tel:${phone}`));
  const remind = usePerson(text.sendTo, contactOf(data), ({ name, phone }) => data && openWhatsApp(text.remind.message({ name, flat: data.flat.number, amount: rupees(data.toPay), month: monthName(data.month), society: data.society }), phone));
  const [all, setAll] = useState(false); // all payments, or the latest
  if (!data || failed) return <Loading shape="details" failed={failed} retry={load} />;
  const { flat, toPay, oldDues, advance, months, payments } = data;
  const hasPhone = !!(flat.phone || flat.tenantPhone);

  const person = (role: string, name: string, phone: string) => (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text size="small" color={colors.muted}>
          {role}
        </Text>
        <Text size="strong">{name || words.noName}</Text>
        {phone !== '' && <Text color={colors.muted}>{phone}</Text>}
      </View>
    </View>
  );

  return (
    <Screen
      pull={pull}
      top={
        <View style={{ gap: space.xs }}>
          <Text color={colors.mint}>{flat.owner || words.noName}</Text>
          <Text size="hero" color={colors.white}>
            {rupees(toPay)}
          </Text>
          <Text color={colors.mint}>{toPay ? words.toPay : words.noDues}</Text>
          {oldDues > 0 && <Pill tone="due" title={text.payments.oldDues(rupees(oldDues))} />}
          {advance > 0 && <Pill tone="paid" title={text.payments.advance(rupees(advance))} />}
        </View>
      }
      header={
        <TopBar title={text.flat(flat.number)} color={colors.white}>
          {canEdit() && <Button title={text.edit} icon={PencilSimpleIcon} kind="small" onPress={() => router.push(`/flat/edit?id=${id}`)} />}
        </TopBar>
      }
      footer={canEdit() && <Button title={words.record} kind={toPay ? 'main' : 'outline'} onPress={() => router.push(`/pay/${id}`)} />}
    >
      <ActionRow
        actions={[
          ...(hasPhone ? [{ title: words.callOne, icon: PhoneIcon, onPress: call.ask }] : []),
          ...(hasPhone && toPay ? [{ title: words.remind, icon: WhatsappLogoIcon, onPress: remind.ask }] : []),
          { title: words.statement, icon: ScrollIcon, onPress: () => router.push(`/statement/${id}`) },
        ]}
      />
      {call.sheet}
      {remind.sheet}
      {months.length > 0 && <MonthMarks months={months} />}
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
            <Text size="small" color={colors.green}>
              {text.payments.receipt}
            </Text>
            <CaretRightIcon size={16} color={colors.green} />
          </Pressable>
        ))}
        {!all && payments.length > latest && <Button title={words.showAll(payments.length)} kind="small" onPress={() => setAll(true)} />}
      </Card>
      <Card>
        {person(words.owner, flat.owner, flat.phone)}
        {flat.lives === 'tenant' && person(words.tenant, flat.tenant, flat.tenantPhone)}
        {flat.lives === 'empty' && <Text color={colors.muted}>{words.empty}</Text>}
        <Text color={colors.muted}>{words.monthly(rupees(flat.amount))}</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  payment: { minHeight: 56, borderTopWidth: 1, borderColor: colors.border },
});
