import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import type { ExpenseType } from '@/api/expenses';
import { Text } from '@/components/Text';
import { typeIcon } from '@/components/typeIcon';
import { colors, radius, space } from '@/theme';

type Props = { label: string; types: ExpenseType[]; value?: string; onChange: (code: string) => void };

// Expense types as tiles with pictures
export function TypePicker({ label, types, value, onChange }: Props) {
  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {types.map(({ code, name }) => {
          const on = code === value;
          const Icon = typeIcon(code);
          return (
            <Pressable
              key={code}
              accessibilityRole="radio"
              accessibilityLabel={name}
              accessibilityState={{ checked: on }}
              onPress={() => {
                Keyboard.dismiss();
                onChange(code);
              }}
              style={[styles.tile, on && styles.on]}
            >
              <Icon size={28} color={on ? colors.white : colors.green} weight={on ? 'fill' : 'regular'} />
              <Text size="small" maxFontSizeMultiplier={1.15} color={on ? colors.white : colors.text} style={{ textAlign: 'center' }}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  tile: { width: '31%', flexGrow: 1, minHeight: 84, alignItems: 'center', justifyContent: 'center', gap: space.xs, paddingVertical: space.s, paddingHorizontal: 2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.m, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.green },
});
