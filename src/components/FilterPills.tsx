import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/Text';
import { colors, radius, space } from '@/theme';

type Props<T extends string> = { options: { value: T; title: string }[]; value: T; onChange: (value: T) => void };

// Shows part of a list. The row moves sideways when it does not fit.
export function FilterPills<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup" style={styles.list} contentContainerStyle={styles.pills}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(option.value)} style={({ pressed }) => [styles.pill, on && styles.on, pressed && { opacity: 0.6 }]}>
            <Text size="small" color={on ? colors.green : colors.text}>
              {option.title}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0, marginHorizontal: -space.l },
  pills: { gap: space.s, paddingHorizontal: space.l },
  pill: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.mint },
});
