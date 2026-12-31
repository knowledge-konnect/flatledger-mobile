import { StyleSheet, View } from 'react-native';
import type { SpentOn } from '@/api/expenses';
import { Text } from '@/components/Text';
import { typeIcon } from '@/components/typeIcon';
import { rupees } from '@/format';
import { colors, space } from '@/theme';

// Where the money went, biggest first. Each bar is compared with the biggest one.
export function SpendBars({ items }: { items: SpentOn[] }) {
  return items.map(({ code, type, amount }) => {
    const Icon = typeIcon(code);
    return (
      <View key={code} style={styles.row}>
        <Icon size={24} color={colors.green} />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.words}>
            <Text style={{ flex: 1 }}>{type}</Text>
            <Text size="strong">{rupees(amount)}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(amount / items[0].amount) * 100}%` }]} />
          </View>
        </View>
      </View>
    );
  });
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.m },
  words: { flexDirection: 'row', gap: space.m },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.mint },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.progress },
});
