import { Pressable, StyleSheet } from 'react-native';
import { SideRow } from '@/components/SideRow';
import { Text } from '@/components/Text';
import { colors, radius, space } from '@/theme';

type Props<T extends string> = { options: { value: T; title: string }[]; value: T; onChange: (value: T) => void };

// Shows part of a list
export function FilterPills<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <SideRow accessibilityRole="radiogroup">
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
    </SideRow>
  );
}

const styles = StyleSheet.create({
  pill: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.mint },
});
