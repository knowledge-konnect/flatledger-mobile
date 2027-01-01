import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { colors, space } from '@/theme';

// A name and an amount. last is the result, under a line.
export function TotalRow({ name, value, last = false }: { name: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last && styles.last]}>
      <Text size={last ? 'strong' : 'body'} style={{ flex: 1 }}>
        {name}
      </Text>
      <Text size={last ? 'title' : 'strong'}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: space.m },
  last: { paddingTop: space.s, borderTopWidth: 2, borderColor: colors.text },
});
