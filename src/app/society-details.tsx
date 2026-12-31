import { useState } from 'react';
import { getSociety, saveSociety } from '@/api/society';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { savedAndBack } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

export default function SocietyDetails() {
  const { data, failed, load } = useLoad(getSociety);
  const [changes, setChanges] = useState<{ name?: string; address?: string }>({});
  const saving = useSave();
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const { name, address } = { ...data, ...changes };
  const save = () => saving.run(() => saveSociety({ name: name.trim(), address: address.trim() }), savedAndBack);
  return (
    <Screen header={<TopBar title={text.more.society.title} />} footer={<SaveFooter saving={saving} title={text.save} missing={!name.trim() ? text.society.needName : !address.trim() && text.society.needAddress} onPress={save} />}>
      <LeaveGuard when={Object.keys(changes).length > 0 && !saving.busy} />
      <Field label={text.society.name} value={name} onChangeText={(value) => setChanges({ ...changes, name: value })} maxLength={40} autoCapitalize="words" />
      <Field label={text.society.address} value={address} onChangeText={(value) => setChanges({ ...changes, address: value })} maxLength={200} autoCapitalize="words" />
    </Screen>
  );
}
