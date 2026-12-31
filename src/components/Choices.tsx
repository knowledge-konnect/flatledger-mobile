import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { colors, radius, space } from '@/theme';

type Props<T> = { label: string; options: readonly { value: T; title: string }[]; value?: T; onChange: (value: T) => void };

// Pick one from a few
export function Choices<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(option.value)} style={[styles.option, on && styles.on]}>
              <Text size="strong" color={on ? colors.green : colors.text} style={{ textAlign: 'center' }}>
                {option.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  option: { flexGrow: 1, minWidth: '30%', minHeight: 52, paddingHorizontal: space.m, paddingVertical: space.xs, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.m, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.mint },
});
