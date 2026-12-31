import { useState } from 'react';
import { cancelDeletion, getSociety, requestDeletion } from '@/api/society';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay } from '@/format';
import { openApp } from '@/openApp';
import { colors } from '@/theme';
import { showToast } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.deletion;

// Asks for the society to be deleted after 30 days, or stops it
export default function DeleteAccount() {
  const { data: society, failed, load } = useLoad(getSociety);
  const [password, setPassword] = useState('');
  const saving = useSave();
  if (!society || failed) return <Loading failed={failed} retry={load} />;
  const { name, deletionDate } = society;

  const finish = (message: string) => {
    showToast(message);
    openApp('/home');
  };

  if (deletionDate)
    return (
      <Screen header={<TopBar title={words.title} />} footer={<SaveFooter saving={saving} title={words.keep} onPress={() => saving.run(cancelDeletion, () => finish(words.kept))} />}>
        <Text size="heading">{words.notice(fullDay(deletionDate))}</Text>
        <Text>{words.canKeep}</Text>
      </Screen>
    );

  return (
    <Screen
      header={<TopBar title={words.title} />}
      footer={
        <>
          {saving.problem !== '' && (
            <Text color={colors.red} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
              {saving.problem}
            </Text>
          )}
          <Button title={words.ask} kind="danger" disabled={!password} busy={saving.busy} onPress={() => saving.run(() => requestDeletion(password), () => finish(words.asked))} />
        </>
      }
    >
      <Text size="heading">{words.what(name)}</Text>
      <Text>{words.wait}</Text>
      <Text>{words.saveFirst}</Text>
      <Field label={words.password} password value={password} onChangeText={setPassword} autoCapitalize="none" autoComplete="current-password" />
    </Screen>
  );
}
