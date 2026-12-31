import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { signUp } from '@/api/account';
import { isEmail, isStrongPassword } from '@/checks';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Field, type FieldRef } from '@/components/Field';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { colors, space } from '@/theme';
import { useSave } from '@/useSave';

export default function Signup() {
  const { society = '', address = '' } = useLocalSearchParams<{ society: string; address: string }>();
  const emailField = useRef<FieldRef>(null);
  const passwordField = useRef<FieldRef>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const saving = useSave();

  function submit() {
    setTried(true);
    if (!name.trim() || !isEmail(email) || !isStrongPassword(password)) return;
    saving.run(() => signUp({ society, address, name: name.trim(), email: email.trim(), password }), () => openApp('/setup'), text.signup.failed);
  }

  return (
    <Screen
      header={<BackButton />}
      footer={
        <>
          <SaveFooter saving={saving} title={text.createAccount} onPress={submit} />
          <Button title={text.signup.haveAccount} kind="link" onPress={() => router.replace('/login')} />
        </>
      }
    >
      <View style={{ gap: space.s }}>
        <Text size="title" accessibilityRole="header">
          {text.signup.title}
        </Text>
        <Text color={colors.muted}>{text.signup.body(society)}</Text>
      </View>
      <Field
        label={text.signup.name}
        next={emailField}
        value={name}
        onChangeText={setName}
        error={tried && !name.trim() ? text.errors.name : undefined}
        autoCapitalize="words"
        autoComplete="name"
      />
      <Field
        ref={emailField}
        label={text.email}
        next={passwordField}
        placeholder={text.emailExample}
        value={email}
        onChangeText={setEmail}
        error={tried && !isEmail(email) ? text.errors.email : undefined}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
        ref={passwordField}
        label={text.password}
        hint={text.errors.newPassword}
        password
        value={password}
        onChangeText={setPassword}
        error={tried && !isStrongPassword(password) ? text.errors.newPassword : undefined}
        autoCapitalize="none"
        autoComplete="new-password"
        onSubmitEditing={submit}
      />
      <Text size="small" color={colors.muted}>
        {text.signup.agree}
        <Text size="small" color={colors.green} accessibilityRole="link" onPress={() => Linking.openURL('https://www.flatledger.in/terms')}>
          {text.more.terms}
        </Text>
        {text.signup.and}
        <Text size="small" color={colors.green} accessibilityRole="link" onPress={() => Linking.openURL('https://www.flatledger.in/privacy')}>
          {text.more.privacy}
        </Text>
      </Text>
    </Screen>
  );
}
