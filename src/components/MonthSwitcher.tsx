import { View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { shortMonthYear } from '@/format';
import { CaretLeftIcon, CaretRightIcon } from '@/icons';
import { colors, space } from '@/theme';

type Props = { at: { month: string; earlier?: string; later?: string }; onChange: (month?: string) => void; color?: string };

export function MonthSwitcher({ at, onChange, color = colors.text }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: -space.m }}>
      <IconButton icon={CaretLeftIcon} color={color} label={text.earlierMonth} disabled={!at.earlier} onPress={() => onChange(at.earlier)} />
      <Text size="strong" color={color} maxFontSizeMultiplier={1.1}>{shortMonthYear(at.month)}</Text>
      <IconButton icon={CaretRightIcon} color={color} label={text.laterMonth} disabled={!at.later} onPress={() => onChange(at.later)} />
    </View>
  );
}
