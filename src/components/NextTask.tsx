import { type Href, router } from 'expo-router';
import { canEdit } from '@/api/client';
import type { Home } from '@/api/home';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { addDays, dueDate, today } from '@/dates';
import { text } from '@/en';
import { monthName } from '@/format';
import { AddressBookIcon, type Icon, ShareNetworkIcon, WhatsappLogoIcon } from '@/icons';
import { colors } from '@/theme';

const words = text.nextTask;

type Task = { note?: string; button?: string; icon?: Icon; href?: Href };

function nextTask({ billed, flats, month, dueDay, withoutPhone }: Home): Task {
  const unpaid = flats.filter((flat) => flat.state !== 'paid').length;
  const phonesMissing = withoutPhone.length > flats.length / 2;
  if (!billed && !unpaid && !phonesMissing) return { note: words.noBills(monthName(addDays(`${month}-01`, 0, 1))) };
  if (billed && !unpaid) return { button: words.share, icon: ShareNetworkIcon, href: `/share?month=${month}` };
  if (phonesMissing && canEdit()) return { note: words.noPhones(withoutPhone.length), button: words.addPhones, icon: AddressBookIcon, href: `/flat/edit?id=${withoutPhone[0]}&fill=yes` };
  if (today() <= dueDate(month, dueDay)) return {}; // the due pill says the rest
  return { button: words.remind(unpaid), icon: WhatsappLogoIcon, href: '/remind' };
}

// The one thing worth doing now, on the dark card
export function NextTask({ home }: { home: Home }) {
  const { note, button, icon, href } = nextTask(home);
  return (
    <>
      {note && <Text color={colors.mint}>{note}</Text>}
      {button && href && <Button title={button} icon={icon} kind="small" onPress={() => router.push(href)} />}
    </>
  );
}
