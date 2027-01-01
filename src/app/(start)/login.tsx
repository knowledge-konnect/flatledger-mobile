import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { logIn } from '@/api/account';
import { Button } from '@/components/Button';
import { Field, type FieldRef } from '@/components/Field';
import { PictureScreen } from '@/components/PictureScreen';
import { SaveFooter } from '@/components/SaveFooter';
import { SocietyBuilding } from '@/components/SocietyBuilding';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { firstScreen, openApp } from '@/openApp';
import { colors, space } from '@/theme';
import { useSave } from '@/useSave';

export default function Login() {
  const passwordField = useRef<FieldRef>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();

  function submit() {
    setTried(true);
    if (!email.trim() || !password) return;
    saving.run(async () => firstScreen(await logIn({ email: email.trim(), password })), openApp, text.login.failed);
  }

  return (
    <PictureScreen
      picture={<SocietyBuilding name="FlatLedger" />}
      footer={
        <>
          <SaveFooter saving={saving} title={text.logIn} onPress={submit} />
          <Button title={text.login.newHere} kind="link" onPress={() => router.replace('/society')} />
        </>
      }
    >
      <View style={{ gap: space.xs }}>
        <Text size="title" accessibilityRole="header">
          {text.login.title}
        </Text>
        <Text color={colors.muted}>{text.login.body}</Text>
      </View>
      <Field
        label={text.login.email}
        next={passwordField}
        value={email}
        onChangeText={setEmail}
        error={tried && !email.trim() ? text.errors.login : undefined}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
        ref={passwordField}
        label={text.password}
        password
        value={password}
        onChangeText={setPassword}
        error={tried && !password ? text.errors.password : undefined}
        autoCapitalize="none"
        autoComplete="current-password"
        onSubmitEditing={submit}
      />
      <Button title={text.login.forgot} kind="link" onPress={() => Linking.openURL('https://www.flatledger.in/forgot-password')} />
    </PictureScreen>
  );
}
