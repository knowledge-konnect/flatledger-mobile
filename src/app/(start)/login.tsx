import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking } from 'react-native';
import { logIn } from '@/api/account';
import { isEmail } from '@/checks';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { PictureScreen } from '@/components/PictureScreen';
import { SaveFooter } from '@/components/SaveFooter';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { useSave } from '@/useSave';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();

  function submit() {
    setTried(true);
    if (!isEmail(email) || !password) return;
    saving.run(() => logIn({ email: email.trim(), password }), () => openApp('/home'), text.login.failed);
  }

  return (
    <PictureScreen
      picture={<Image source={require('../../../assets/pictures/front-door.png')} resizeMode="contain" style={{ width: '100%', height: '100%' }} />}
      footer={
        <>
          <SaveFooter saving={saving} title={text.logIn} onPress={submit} />
          <Button title={text.login.newHere} kind="link" onPress={() => router.replace('/society')} />
        </>
      }
    >
      <Text size="title" accessibilityRole="header">
        {text.login.title}
      </Text>
      <Field
        label={text.email}
        placeholder={text.emailExample}
        value={email}
        onChangeText={setEmail}
        error={tried && !isEmail(email) ? text.errors.email : undefined}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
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
