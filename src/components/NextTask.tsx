import { router } from 'expo-router';
import { AddressBookIcon, CalendarCheckIcon, ConfettiIcon, type Icon, WhatsappLogoIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import type { Home } from '@/api/home';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { addDays, today } from '@/dates';
import { text } from '@/en';
import { monthName } from '@/format';
import { colors, radius, space } from '@/theme';

const words = text.nextTask;

type Task = { icon: Icon; title: string; note?: string; action?: string; go?: () => void };

function nextTask({ billed, flats, flatsPaid, month, dueDay, withoutPhone }: Home): Task {
  const unpaid = flats - flatsPaid;
  if (!billed && !unpaid && withoutPhone.length <= flats / 2) return { icon: CalendarCheckIcon, title: words.noBills, note: words.nextBills(monthName(addDays(`${month}-01`, 0, 1))) };
  if (billed && !unpaid) return { icon: ConfettiIcon, title: words.allPaid(monthName(month)), action: words.share, go: () => router.push(`/share?month=${month}`) };
  if (withoutPhone.length > flats / 2 && canEdit()) return { icon: AddressBookIcon, title: words.addPhones, note: words.flatsLeft(withoutPhone.length), action: words.add, go: () => router.push(`/flat/edit?id=${withoutPhone[0]}&fill=yes`) };
  const late = today() > `${month}-${String(dueDay).padStart(2, '0')}`;
  if (!late) return { icon: CalendarCheckIcon, title: words.unpaid(unpaid), note: words.dueBy(`${dueDay} ${monthName(month)}`) };
  return { icon: WhatsappLogoIcon, title: words.unpaid(unpaid), action: words.remind, go: () => router.push('/remind') };
}

// The one thing worth doing now
export function NextTask({ home }: { home: Home }) {
  const { icon: Icon, title, note, action, go } = nextTask(home);
  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Icon size={26} color={colors.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text size="strong">{title}</Text>
          {note && (
            <Text size="small" color={colors.muted}>
              {note}
            </Text>
          )}
        </View>
        {action && go && <Button title={action} onPress={go} />}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  icon: { width: 46, height: 46, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
});
