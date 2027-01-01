import { useState } from 'react';
import { View } from 'react-native';
import type { Flat } from '@/api/flats';
import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { text } from '@/en';
import { space } from '@/theme';

export type Contact = Pick<Flat, 'owner' | 'phone' | 'tenant' | 'tenantPhone'>;
type Person = { name: string; phone: string };

// The owner, or the one that is picked in the sheet when the tenant has a phone too. Put the sheet on the page.
export function usePerson(title: string, flat: Contact, onPick: (person: Person) => void) {
  const [open, setOpen] = useState(false);
  const people = [
    { role: text.flatDetails.owner, name: flat.owner, phone: flat.phone },
    { role: text.flatDetails.tenant, name: flat.tenant, phone: flat.tenantPhone },
  ].filter((person) => person.phone);
  const pick = (person: Person) => {
    setOpen(false);
    onPick(person);
  };
  return {
    ask: () => (people.length > 1 ? setOpen(true) : pick(people[0] ?? { name: flat.owner, phone: '' })),
    sheet: (
      <Sheet title={title} open={open} close={() => setOpen(false)}>
        <View style={{ gap: space.m, paddingTop: space.s }}>
          {people.map((person) => (
            <Button key={person.role} title={[person.role, person.name].filter(Boolean).join(': ')} kind="outline" onPress={() => pick(person)} />
          ))}
        </View>
      </Sheet>
    ),
  };
}
