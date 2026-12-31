import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { space } from '@/theme';

type Props = { title: string; body: string; yes: string; onYes: () => void; close: () => void };

// Asks before something is saved. Open while body has words.
export function Question({ title, body, yes, onYes, close }: Props) {
  return (
    <Sheet title={title} open={body !== ''} close={close}>
      <View style={{ gap: space.m, paddingTop: space.s }}>
        <Text>{body}</Text>
        <Button title={yes} onPress={onYes} />
        <Button title={text.goBack} kind="outline" onPress={close} />
      </View>
    </Sheet>
  );
}
