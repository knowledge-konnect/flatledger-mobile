import { router } from 'expo-router';
import { canEdit } from '@/api/client';
import type { MonthMoney } from '@/api/home';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { today } from '@/dates';
import { text } from '@/en';
import { monthName } from '@/format';
import { ShareNetworkIcon } from '@/icons';
import { getSaved } from '@/saved';

// In the first 10 days of a month, until last month's report is shared from this phone
export function ShareReminder({ months }: { months: MonthMoney[] }) {
  const last = months[months.length - 2]?.month;
  if (!last || !canEdit() || Number(today().slice(8)) > 10 || getSaved('shared') === last) return null;
  return (
    <Card>
      <Text size="strong">{text.home.reportReady(monthName(last))}</Text>
      <Button title={text.home.shareReport} icon={ShareNetworkIcon} kind="small" onPress={() => router.push(`/report?month=${last}`)} />
    </Card>
  );
}
