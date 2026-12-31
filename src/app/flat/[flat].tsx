import { router, useLocalSearchParams } from 'expo-router';
import { CaretRightIcon, PencilSimpleIcon, PhoneIcon } from 'phosphor-react-native';
import { useCallback } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getFlat } from '@/api/flats';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay, rupees } from '@/format';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.flatDetails;

export default function FlatScreen() {
  const { flat: id } = useLocalSearchParams<{ flat: string }>();
  const { data, failed, load } = useLoad(useCallback(() => getFlat(id), [id]));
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
      header={
        <TopBar title={text.flat(flat.number)}>
          {canEdit() && <Button title={text.edit} icon={PencilSimpleIcon} kind="small" onPress={() => router.push(`/flat/edit?id=${id}`)} />}
        </TopBar>
      }
    >
      <Card>
        <Text color={colors.muted}>{toPay ? words.toPay : words.noDues}</Text>
        <Text size="hero">{rupees(toPay)}</Text>
        {oldDues > 0 && <Text color={colors.muted}>{text.payments.oldDues(rupees(oldDues))}</Text>}
        {advance > 0 && <Text color={colors.muted}>{text.payments.advance(rupees(advance))}</Text>}
        {canEdit() && <Button title={words.record} kind={toPay ? 'main' : 'outline'} onPress={() => router.push(`/pay/${id}`)} />}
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
        {payments.map((payment) => (
          <Pressable key={payment.id} accessibilityRole="button" onPress={() => router.push(`/receipt/${payment.id}`)} style={[styles.row, styles.payment]}>
            <View style={{ flex: 1 }}>
              <Text size="strong">{rupees(payment.amount)}</Text>
              <Text size="small" color={colors.muted}>
                {`${fullDay(payment.date)}, ${payment.method}`}
              </Text>
            </View>
            <CaretRightIcon size={20} color={colors.muted} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  payment: { minHeight: 56, borderTopWidth: 1, borderColor: colors.border },
});
