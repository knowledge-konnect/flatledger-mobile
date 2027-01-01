import { View } from 'react-native';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { space } from '@/theme';

type Props<T> = { label?: string; options: readonly { value: T; title: string }[]; value?: T; onChange: (value: T) => void };

// Pick one from a few
export function Choices<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  return (
    <View style={{ gap: space.s }}>
      {label && <Text size="strong">{label}</Text>}
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        {options.map((option) => (
          <Chip key={option.value} title={option.title} on={option.value === value} onPress={() => onChange(option.value)} />
        ))}
      </View>
    </View>
  );
}
