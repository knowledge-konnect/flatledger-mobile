import { useState } from 'react';
import { changePassword } from '@/api/account';
import { isStrongPassword } from '@/checks';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { savedAndBack } from '@/toast';
import { useSave } from '@/useSave';

const words = text.newPassword2;

export default function ChangePassword() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();

  function save() {
    setTried(true);
    if (!current || !isStrongPassword(next)) return;
    saving.run(() => changePassword({ current, next }), savedAndBack, words.failed);
  }

  return (
    <Screen header={<TopBar title={text.changePassword} />} footer={<SaveFooter saving={saving} title={text.save} onPress={save} />}>
      <LeaveGuard when={(current !== '' || next !== '') && !saving.busy} />
      <Field label={words.current} password value={current} onChangeText={setCurrent} autoCapitalize="none" autoComplete="current-password" error={tried && !current ? text.errors.password : undefined} />
      <Field label={words.next} placeholder={text.signup.passwordHint} password value={next} onChangeText={setNext} autoCapitalize="none" autoComplete="new-password" error={tried && !isStrongPassword(next) ? text.errors.newPassword : undefined} />
    </Screen>
  );
}
