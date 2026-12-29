import { WhatsappLogoIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import type { Flat } from '@/api/flats';
import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { text } from '@/en';
import { space } from '@/theme';
import { openWhatsApp } from '@/whatsapp';

type Contact = Pick<Flat, 'owner' | 'phone' | 'tenant' | 'tenantPhone'>;
type Props = { title: string; label?: string; small?: boolean; flat: Contact; message: (name: string) => string; onOpened?: () => void };

// Opens WhatsApp for the owner. When the tenant has a phone too, asks whom to send it to.
export function WhatsAppButton({ title, label, small = false, flat, message, onOpened }: Props) {
  const [choosing, setChoosing] = useState(false);
  const people = [
    { role: text.flatDetails.owner, name: flat.owner, phone: flat.phone },
    { role: text.flatDetails.tenant, name: flat.tenant, phone: flat.tenantPhone },
  ].filter((person) => person.phone);

  const send = (person = { name: flat.owner, phone: '' }) => {
    setChoosing(false);
    openWhatsApp(message(person.name), person.phone);
    onOpened?.();
  };

  return (
    <>
      <Button title={title} label={label} icon={WhatsappLogoIcon} kind={small ? 'small' : 'main'} onPress={() => (people.length > 1 ? setChoosing(true) : send(people[0]))} />
      <Sheet title={text.sendTo} open={choosing} close={() => setChoosing(false)}>
        <View style={{ gap: space.m, paddingTop: space.s }}>
          {people.map((person) => (
            <Button key={person.role} title={[person.role, person.name].filter(Boolean).join(': ')} kind="outline" onPress={() => send(person)} />
          ))}
        </View>
      </Sheet>
    </>
  );
}
