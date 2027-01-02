import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AmountInput } from '@/components/AmountInput';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { CheckIcon } from '@/icons';
import { colors, space } from '@/theme';

type Props = {
  title: string;
  label: string; // for screen readers, like Flat 101
  note?: string;
  start: ReactNode; // flat number or picture
  amount: number; // filled in when it is ticked
  value?: number | null; // the amount of a ticked row, undefined when it is not ticked
  onChange: (value?: number | null) => void;
};

// Tick it, and change the amount if it is different
export function TickRow({ title, label, note, start, amount, value, onChange }: Props) {
  const on = value !== undefined;
  return (
    <View style={[styles.row, on && { backgroundColor: colors.mint }]}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={`${label}, ${rupees(amount)}`} accessibilityState={{ checked: on }} onPress={() => onChange(on ? undefined : amount)} style={styles.tick}>
        <View style={[styles.box, on && styles.on]}>{on && <CheckIcon size={16} color={colors.white} weight="bold" />}</View>
        {start}
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2}>{title}</Text>
          {note && (
            <Text size="small" color={colors.muted} numberOfLines={2}>
              {note}
            </Text>
          )}
        </View>
        {!on && (
          <Text size="strong" color={colors.muted}>
            {rupees(amount)}
          </Text>
        )}
      </Pressable>
      {on && <AmountInput small label={label} value={value} onChange={onChange} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingRight: space.m, borderTopWidth: 1, borderColor: colors.border },
  tick: { flex: 1, minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingLeft: space.m, paddingVertical: space.s },
  box: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.fieldBorder, borderRadius: 8, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.green },
});
