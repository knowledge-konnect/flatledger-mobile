import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { getCommittee, type Member, removeMember, type Role, saveMember } from '@/api/committee';
import { isEmail, isPhone, isStrongPassword } from '@/checks';
import { Choices } from '@/components/Choices';
import { ConfirmButton } from '@/components/ConfirmButton';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { savedAndBack, showToast } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.committee;
const empty: Member = { id: '', name: '', email: '', phone: '', role: 'viewer' };
const roles = (['society_admin', 'viewer'] as Role[]).map((value) => ({ value, title: words.roles[value] }));

// Adds a member, or changes one when the address has an id
export default function EditMember() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const { data: members, failed, load } = useLoad(getCommittee);
  const [changes, setChanges] = useState<Partial<Member>>({});
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();
  if (!members || failed) return <Loading failed={failed} retry={load} />;

  const member = { ...(members.find((one) => one.id === id) ?? empty), ...changes };
  const change = (values: Partial<Member>) => setChanges({ ...changes, ...values });
  const errors = {
    name: member.name.trim() ? undefined : words.needName,
    email: isEmail(member.email) ? undefined : text.errors.email,
    phone: isPhone(member.phone) ? undefined : text.errors.phone,
    password: id || isStrongPassword(password) ? undefined : text.errors.newPassword,
  };

  function save() {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    saving.run(() => saveMember({ ...member, name: member.name.trim(), email: member.email.trim() }, password), savedAndBack);
  }

  return (
    <Screen header={<TopBar title={id ? words.change : words.addTitle} />} footer={<SaveFooter saving={saving} title={text.save} onPress={save} />}>
      <LeaveGuard when={Object.keys(changes).length > 0 && !saving.busy} />
      <Field label={words.name} value={member.name} onChangeText={(name) => change({ name })} maxLength={100} autoCapitalize="words" error={tried ? errors.name : undefined} />
      <Field label={text.email} value={member.email} onChangeText={(email) => change({ email })} maxLength={200} keyboardType="email-address" autoCapitalize="none" error={tried ? errors.email : undefined} />
      <Field label={text.phone} value={member.phone} onChangeText={(phone) => change({ phone: phone.replace(/\D/g, '') })} maxLength={10} keyboardType="number-pad" error={tried ? errors.phone : undefined} />
      <Choices label={words.role} options={roles} value={member.role} onChange={(role) => change({ role })} />
      {id === '' && <Field label={words.password} placeholder={text.signup.passwordHint} password value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="off" error={tried ? errors.password : undefined} />}
      {id !== '' && <ConfirmButton title={words.remove} question={words.sure(member.name)} onConfirm={() => saving.run(() => removeMember(id), () => (showToast(text.removed), router.back()), words.onlyAdmin)} />}
    </Screen>
  );
}
