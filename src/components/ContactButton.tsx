import { Contact, requestPermissionsAsync } from 'expo-contacts';
import { AddressBookIcon } from 'phosphor-react-native';
import { Platform } from 'react-native';
import { Button } from '@/components/Button';
import { text } from '@/en';
import { showToast } from '@/toast';

// Fills a name and phone from the phone's contacts
export function ContactButton({ onPick }: { onPick: (name: string, phone: string) => void }) {
  if (Platform.OS === 'web') return null;

  async function pick() {
    try {
      const { granted } = await requestPermissionsAsync();
      if (!granted) return showToast(text.contacts.notAllowed);
      const contact = await Contact.presentPicker();
      if (!contact) return;
      const [name, phones] = await Promise.all([contact.getFullName(), contact.getPhones()]);
      const phone = phones.map(({ number }) => (number ?? '').replace(/\D/g, '').slice(-10)).find((digits) => digits.length === 10);
      onPick(name, phone ?? '');
      if (!phone) showToast(text.contacts.noPhone);
    } catch {
      showToast(text.contacts.failed);
    }
  }

  return <Button title={text.contacts.pick} icon={AddressBookIcon} kind="outline" onPress={pick} />;
}
