import { View } from 'react-native';
import { Text } from '@/components/Text';
import { colors, radius, space } from '@/theme';

// The flat number at the start of a row, the same in every list
export function FlatNumber({ number }: { number: string }) {
  return (
    <View style={{ minWidth: 52, maxWidth: 96, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.s, borderRadius: radius.s, backgroundColor: colors.mint }}>
      <Text size="strong" color={colors.green}>
        {number}
      </Text>
    </View>
  );
}
