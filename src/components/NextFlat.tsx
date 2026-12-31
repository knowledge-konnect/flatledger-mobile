import { router } from 'expo-router';
import { getMaintenance } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { text } from '@/en';
import { ArrowRightIcon } from '@/icons';
import { useLoad } from '@/useLoad';

// After a payment: straight to the next flat that has to pay
export function NextFlat({ after }: { after: string }) {
  const { data } = useLoad(getMaintenance);
  if (!data) return null;
  const at = data.flats.findIndex((flat) => flat.id === after);
  const unpaid = data.flats.filter((flat) => flat.toPay > 0 && flat.id !== after);
  const next = unpaid.find((flat) => data.flats.indexOf(flat) > at) ?? unpaid[0];
  return next ? <Button title={text.receipt.next(next.number)} icon={ArrowRightIcon} kind="small" onPress={() => router.replace(`/pay/${next.id}`)} /> : null;
}
