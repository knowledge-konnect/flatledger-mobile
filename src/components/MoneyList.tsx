import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { CaretRightIcon, type Icon } from '@/icons';
import { box, colors, space } from '@/theme';

type Item = { id: string; title: string; note: string; amount: number; icon?: Icon; sign?: '+' | '−' };

export function MoneyList({ items, onPress }: { items: Item[]; onPress?: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <View style={styles.list}>
      {items.map(({ id, title, note, amount, icon: Icon, sign }, i) => (
        <Pressable key={id} accessibilityRole={onPress && 'button'} disabled={!onPress} onPress={() => onPress?.(id)} style={({ pressed }) => [styles.row, i > 0 && styles.line, pressed && { backgroundColor: colors.mint }]}>
          {Icon && (
            <View style={styles.icon}>
              <Icon size={24} color={colors.green} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text size="strong" numberOfLines={2}>{title}</Text>
            <Text size="small" color={colors.muted} numberOfLines={2}>
              {note}
            </Text>
          </View>
          <Text size="strong" color={sign === '+' ? colors.green : colors.text}>
            {[sign, rupees(amount)].filter(Boolean).join(' ')}
          </Text>
          {onPress && <CaretRightIcon size={18} color={colors.muted} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { ...box, overflow: 'hidden' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, paddingVertical: space.s },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: space.xs, borderRadius: 22, backgroundColor: colors.mint },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
