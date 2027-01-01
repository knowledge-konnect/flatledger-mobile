import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { today } from '@/dates';
import { text } from '@/en';
import { monthYear } from '@/format';
import { space } from '@/theme';

type Props = { title: string; question: string; date?: string; onConfirm: () => void };

// Asks once more before deleting. date is the day of a payment or expense: an old one changes balances that were shared already.
export function ConfirmButton({ title, question, date, onConfirm }: Props) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button title={title} kind="remove" onPress={() => setAsking(true)} />;
  return (
    <View style={{ gap: space.m }}>
      <Text accessibilityLiveRegion="polite">{[question, date && date.slice(0, 7) < today().slice(0, 7) && text.oldMonth(monthYear(date))].filter(Boolean).join(' ')}</Text>
      <View style={{ flexDirection: 'row', gap: space.m }}>
        <View style={{ flex: 1 }}>
          <Button title={text.keep} kind="outline" onPress={() => setAsking(false)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title={title} kind="danger" onPress={onConfirm} />
        </View>
      </View>
    </View>
  );
}
