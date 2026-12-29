import { MinusIcon, PlusIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors } from '@/theme';

type Props = { label: string; value: number; max: number; onChange: (value: number) => void };

export function Stepper({ label, value, max, onChange }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text size="strong" style={{ flex: 1 }}>
        {label}
      </Text>
      <IconButton icon={MinusIcon} label={text.oneLess(label)} color={colors.green} disabled={value <= 1} onPress={() => onChange(value - 1)} />
      <Text size="amount" style={{ minWidth: 40, textAlign: 'center' }}>
        {value}
      </Text>
      <IconButton icon={PlusIcon} label={text.oneMore(label)} color={colors.green} disabled={value >= max} onPress={() => onChange(value + 1)} />
    </View>
  );
}
