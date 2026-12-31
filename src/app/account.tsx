import { router } from 'expo-router';
import { useState } from 'react';
import { getMe, savePhone } from '@/api/account';
import { canEdit } from '@/api/client';
import { isPhone } from '@/checks';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { colors } from '@/theme';
import { savedAndBack } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

export default function Account() {
  const { data: me, failed, load } = useLoad(getMe);
  const [typed, setTyped] = useState<string>();
  const saving = useSave();
  if (!me || failed) return <Loading failed={failed} retry={load} />;
  const phone = typed ?? me.phone;
  return (
    <Screen header={<TopBar title={text.more.account.title} />} footer={<SaveFooter saving={saving} title={text.save} missing={!isPhone(phone) && text.errors.phone} onPress={() => saving.run(() => savePhone(phone), savedAndBack)} />}>
      <LeaveGuard when={typed !== undefined && !saving.busy} />
      <Card>
        <Text size="heading">{me.name}</Text>
        <Text color={colors.muted}>{me.email}</Text>
      </Card>
      <Field label={text.phone} value={phone} onChangeText={(value) => setTyped(value.replace(/\D/g, ''))} maxLength={10} keyboardType="number-pad" error={isPhone(phone) ? undefined : text.errors.phone} />
      <Button title={text.changePassword} kind="outline" onPress={() => router.push('/password')} />
      {canEdit() && <Button title={text.deletion.title} kind="remove" onPress={() => router.push('/delete-account')} />}
    </Screen>
  );
}
