import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { space } from '@/theme';

// Asks once more before deleting
export function ConfirmButton({ title, question, onConfirm }: { title: string; question: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button title={title} kind="danger" onPress={() => setAsking(true)} />;
  return (
    <View style={{ gap: space.m }}>
      <Text accessibilityLiveRegion="polite">{question}</Text>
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
