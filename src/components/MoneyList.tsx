import { CaretRightIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { colors, radius, space } from '@/theme';

type Item = { id: string; title: string; note: string; amount: number };

export function MoneyList({ items, empty, onPress }: { items: Item[]; empty: string; onPress?: (id: string) => void }) {
  return (
    <View style={styles.list}>
      {items.length === 0 && <Text style={styles.empty}>{empty}</Text>}
      {items.map(({ id, title, note, amount }, i) => (
        <Pressable key={id} accessibilityRole={onPress && 'button'} disabled={!onPress} onPress={() => onPress?.(id)} style={[styles.row, i > 0 && styles.line]}>
          <View style={{ flex: 1 }}>
            <Text size="strong">{title}</Text>
            <Text size="small" color={colors.muted} numberOfLines={2}>
              {note}
            </Text>
          </View>
          <Text size="strong">{rupees(amount)}</Text>
          {onPress && <CaretRightIcon size={18} color={colors.muted} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
  empty: { padding: space.xl, textAlign: 'center' },
});
