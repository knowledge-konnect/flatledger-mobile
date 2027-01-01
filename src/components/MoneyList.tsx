import { Pressable, StyleSheet, View } from 'react-native';
import { IconBadge } from '@/components/IconBadge';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { CaretRightIcon, type Icon } from '@/icons';
import { box, colors, space } from '@/theme';

type Item = { id: string; title: string; note: string; amount: number; icon?: Icon; sign?: '+' | '−'; green?: boolean; after?: string; more?: string }; // more: a second small line, after: what is left after this entry

export function MoneyList({ items, onPress }: { items: Item[]; onPress?: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <View style={styles.list}>
      {items.map(({ id, title, note, amount, icon, sign, green = sign === '+', after, more }, i) => (
        <Pressable key={id} accessibilityRole={onPress && 'button'} disabled={!onPress} onPress={() => onPress?.(id)} style={({ pressed }) => [styles.row, i > 0 && styles.line, pressed && { backgroundColor: colors.mint }]}>
          {icon && <IconBadge icon={icon} />}
          <View style={{ flex: 1 }}>
            <Text size="strong" numberOfLines={2}>{title}</Text>
            {note !== '' && (
              <Text size="small" color={colors.muted} numberOfLines={2}>
                {note}
              </Text>
            )}
            {more && (
              <Text size="small" color={colors.muted}>
                {more}
              </Text>
            )}
          </View>
          <View style={{ alignItems: 'flex-end', maxWidth: '45%' }}>
            <Text size="strong" color={green ? colors.green : colors.text}>
              {[sign, rupees(amount)].filter(Boolean).join(' ')}
            </Text>
            {after && (
              <Text size="small" maxFontSizeMultiplier={1.1} color={colors.muted} style={{ textAlign: 'right' }}>
                {after}
              </Text>
            )}
          </View>
          {onPress && <CaretRightIcon size={18} color={colors.muted} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { ...box, overflow: 'hidden' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
