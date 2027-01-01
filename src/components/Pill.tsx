import { View } from 'react-native';
import { Text } from '@/components/Text';
import { radius, space, status } from '@/theme';

export type Tone = keyof typeof status;

// A short state in colour: green is fine, yellow is soon or partly, red is late
export function Pill({ title, tone }: { title: string; tone: Tone }) {
  return (
    <View style={{ alignSelf: 'flex-start', maxWidth: '100%', paddingHorizontal: space.s, paddingVertical: 2, borderRadius: radius.s, backgroundColor: status[tone].back }}>
      <Text size="small" maxFontSizeMultiplier={1.1} color={status[tone].text}>
        {title}
      </Text>
    </View>
  );
}
