import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { type Flat, getFlats, removeFlat, saveFlat } from '@/api/flats';
import { isPhone } from '@/checks';
import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { Choices } from '@/components/Choices';
import { ConfirmButton } from '@/components/ConfirmButton';
import { ContactButton } from '@/components/ContactButton';
import { Field } from '@/components/Field';
import { LeaveGuard } from '@/components/LeaveGuard';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { colors, space } from '@/theme';
import { showToast } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.editFlat;
const empty: Flat = { id: '', number: '', owner: '', phone: '', lives: 'owner', tenant: '', tenantPhone: '', amount: 0 };
const lives = (['owner', 'tenant', 'empty'] as Flat['lives'][]).map((value) => ({ value, title: words.lives[value] }));

// Adds a flat, or changes one when the address has an id.
// With fill=yes, saving opens the next flat that has no phone number.
export default function EditFlat() {
  const { id = '', fill } = useLocalSearchParams<{ id?: string; fill?: string }>();
  return <FlatForm key={id} id={id} fill={fill === 'yes'} />;
}

function FlatForm({ id, fill }: { id: string; fill: boolean }) {
  const { data: flats, failed, load } = useLoad(useCallback(getFlats, []));
  const [changes, setChanges] = useState<Partial<Flat>>({});
  const [tried, setTried] = useState(false);
  const saving = useSave();
  if (!flats || failed) return <Loading failed={failed} retry={load} />;

  const flat: Flat = { ...(flats.find((one) => one.id === id) ?? empty), ...changes };
  const change = (values: Partial<Flat>) => setChanges({ ...changes, ...values });
  const digits = (value: string) => value.replace(/\D/g, '');
  const number = flat.number.trim().toUpperCase();
  const taken = flats.some((one) => one.id !== id && one.number === number);
  const numberError = !number ? words.needNumber : taken ? text.setup.flats.exists(number) : undefined;

  const empties = fill ? flats.filter((one) => one.id !== id && !one.phone && !one.tenantPhone) : [];
  const at = flats.findIndex((one) => one.id === id);
  const following = empties.find((one) => flats.indexOf(one) > at) ?? empties[0];
  const goOn = () => (following ? router.replace(`/flat/edit?id=${following.id}&fill=yes`) : router.back());

  function save() {
    setTried(true);
    if (numberError || !isPhone(flat.phone) || (flat.lives === 'tenant' && !isPhone(flat.tenantPhone))) return;
    const tenant = flat.lives === 'tenant' ? {} : { tenant: '', tenantPhone: '' };
    saving.run(() => saveFlat({ ...flat, ...tenant, number, owner: flat.owner.trim() }), () => (showToast(text.saved), goOn()));
  }

  return (
    <Screen header={<TopBar title={id ? text.flat(flat.number) : words.add} />} footer={<SaveFooter saving={saving} title={following ? words.saveNext : text.save} onPress={save} />}>
      <LeaveGuard when={Object.keys(changes).length > 0 && !saving.busy} />
      <Field label={words.number} value={flat.number} onChangeText={(value) => change({ number: value })} maxLength={10} autoCapitalize="characters" error={tried ? numberError : undefined} />
      <Field label={words.owner} value={flat.owner} onChangeText={(owner) => change({ owner })} maxLength={100} autoCapitalize="words" />
      <Field label={words.phone} value={flat.phone} onChangeText={(phone) => change({ phone: digits(phone) })} maxLength={10} keyboardType="number-pad" error={tried && !isPhone(flat.phone) ? text.errors.phone : undefined} />
      <ContactButton onPick={(owner, phone) => change({ owner, phone })} />
      <Choices label={words.whoLives} options={lives} value={flat.lives} onChange={(value) => change({ lives: value })} />
      {flat.lives === 'tenant' && (
        <>
          <Field label={words.tenant} value={flat.tenant} onChangeText={(tenant) => change({ tenant })} maxLength={100} autoCapitalize="words" />
          <Field label={words.tenantPhone} value={flat.tenantPhone} onChangeText={(phone) => change({ tenantPhone: digits(phone) })} maxLength={10} keyboardType="number-pad" error={tried && !isPhone(flat.tenantPhone) ? text.errors.phone : undefined} />
          <ContactButton onPick={(tenant, tenantPhone) => change({ tenant, tenantPhone })} />
        </>
      )}
      <View style={{ gap: space.s }}>
        <Text size="strong">{words.amount}</Text>
        <AmountInput label={words.amount} value={flat.amount || null} onChange={(amount) => change({ amount: amount ?? 0 })} />
        <Text size="small" color={colors.muted}>
          {words.amountHint}
        </Text>
      </View>
      {following && <Button title={words.skip(empties.length)} kind="link" onPress={goOn} />}
      {id !== '' && !fill && <ConfirmButton title={words.remove} question={words.sure(flat.number)} onConfirm={() => saving.run(() => removeFlat(id), () => (showToast(text.removed), router.dismissTo('/flats')), words.cannotRemove)} />}
    </Screen>
  );
}
