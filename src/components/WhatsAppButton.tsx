import { Button } from '@/components/Button';
import { text } from '@/en';
import { WhatsappLogoIcon } from '@/icons';
import { type Contact, usePerson } from '@/usePerson';
import { openWhatsApp } from '@/whatsapp';

type Props = { title: string; label?: string; small?: boolean; flat: Contact; message: (name: string) => string; onOpened?: () => void };

// Opens WhatsApp for the owner. When the tenant has a phone too, asks whom to send it to.
export function WhatsAppButton({ title, label, small = false, flat, message, onOpened }: Props) {
  const { ask, sheet } = usePerson(text.sendTo, flat, ({ name, phone }) => {
    openWhatsApp(message(name), phone);
    onOpened?.();
  });
  return (
    <>
      <Button title={title} label={label} icon={WhatsappLogoIcon} kind={small ? 'small' : 'main'} onPress={ask} />
      {sheet}
    </>
  );
}
