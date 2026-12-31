import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Field, type FieldRef } from '@/components/Field';
import { PictureScreen } from '@/components/PictureScreen';
import { SocietyBuilding } from '@/components/SocietyBuilding';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';

export default function SocietyName() {
  const addressField = useRef<FieldRef>(null);
  const [typed, setTyped] = useState('');
  const [typedAddress, setTypedAddress] = useState('');
  const society = typed.trim();
  const address = typedAddress.trim();
  const next = () => router.push({ pathname: '/signup', params: { society, address } });
  return (
    <PictureScreen
      picture={<SocietyBuilding name={society} placeholder={text.society.board} />}
      footer={<Button title={!society ? text.society.needName : !address ? text.society.needAddress : text.next} disabled={!society || !address} onPress={next} />}
    >
      <View style={{ gap: space.s }}>
        <Text size="title" accessibilityRole="header">
          {text.society.title}
        </Text>
        <Text color={colors.muted}>{text.society.body}</Text>
      </View>
      <Field
        label={text.society.name}
        next={addressField}
        placeholder={text.society.example}
        value={typed}
        onChangeText={setTyped}
        maxLength={40}
        autoCapitalize="words"
      />
      <Field
        ref={addressField}
        label={text.society.address}
        placeholder={text.society.addressExample}
        value={typedAddress}
        onChangeText={setTypedAddress}
        maxLength={200}
        autoCapitalize="words"
      />
    </PictureScreen>
  );
}
