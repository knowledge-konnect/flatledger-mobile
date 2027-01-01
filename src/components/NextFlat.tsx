import { router } from 'expo-router';
import { useCallback } from 'react';
import { getMaintenance } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { monthName } from '@/format';
import { ArrowRightIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

// After a payment: straight to the next flat that still owes the same month
export function NextFlat({ after, month }: { after: string; month?: string }) {
  const { data } = useLoad(useCallback(() => getMaintenance(month), [month]));
  if (!data) return null;
  const at = data.flats.findIndex((flat) => flat.id === after);
  const unpaid = data.flats.filter((flat) => flat.toPay > 0 && flat.id !== after);
  const next = unpaid.find((flat) => data.flats.indexOf(flat) > at) ?? unpaid[0];
  const name = monthName(data.month);
  return (
    <>
      {next && <Button title={text.receipt.next(next.number)} icon={ArrowRightIcon} kind="small" onPress={() => router.replace(`/pay/${next.id}?month=${data.later ? data.month : ''}`)} />}
      <Text size="small" color={colors.muted} style={{ textAlign: 'center' }}>
        {next ? text.receipt.stillUnpaid(unpaid.length, name) : data.flats[at]?.toPay === 0 ? text.receipt.allPaid(name) : ''}
      </Text>
    </>
  );
}
