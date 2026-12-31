import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { changePassword } from '@/api/account';
import { isStrongPassword } from '@/checks';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { savedAndBack, showToast } from '@/toast';
import { useSave } from '@/useSave';

const words = text.newPassword2;

// With first=yes, a new member replaces the password the admin gave them, and only then goes on
export default function ChangePassword() {
  const first = useLocalSearchParams<{ first?: string }>().first === 'yes';
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();

  function save() {
    setTried(true);
    if (!current || !isStrongPassword(next)) return;
    saving.run(() => changePassword({ current, next }), first ? () => (showToast(text.saved), openApp('/home')) : savedAndBack, words.failed);
  }

  return (
    <Screen header={<TopBar tab={first} title={text.changePassword} />} footer={<SaveFooter saving={saving} title={text.save} onPress={save} />}>
      <LeaveGuard when={(current !== '' || next !== '') && !saving.busy} />
      {first && <Text>{words.first}</Text>}
      <Field label={words.current} password value={current} onChangeText={setCurrent} autoCapitalize="none" autoComplete="current-password" error={tried && !current ? text.errors.password : undefined} />
      <Field label={words.next} hint={text.errors.newPassword} password value={next} onChangeText={setNext} autoCapitalize="none" autoComplete="new-password" error={tried && !isStrongPassword(next) ? text.errors.newPassword : undefined} />
    </Screen>
  );
}
