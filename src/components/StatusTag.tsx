import { View } from 'react-native';
import { Text } from '@/components/Text';
import { radius, space, status } from '@/theme';

type Props = { state: keyof typeof status; label: string };

export function StatusTag({ state, label }: Props) {
  return (
    <View style={{ paddingHorizontal: space.m, paddingVertical: space.xs, borderRadius: radius.s, backgroundColor: status[state].back }}>
      <Text size="strong" color={status[state].text}>
        {label}
      </Text>
    </View>
  );
}
