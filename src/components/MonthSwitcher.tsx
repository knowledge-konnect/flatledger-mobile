import { CaretLeftIcon, CaretRightIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { shortMonthYear } from '@/format';
import { space } from '@/theme';

type Props = { at: { month: string; earlier?: string; later?: string }; onChange: (month?: string) => void };

export function MonthSwitcher({ at, onChange }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: -space.m }}>
      <IconButton icon={CaretLeftIcon} label={text.earlierMonth} disabled={!at.earlier} onPress={() => onChange(at.earlier)} />
      <Text size="strong" maxFontSizeMultiplier={1.1}>{shortMonthYear(at.month)}</Text>
      <IconButton icon={CaretRightIcon} label={text.laterMonth} disabled={!at.later} onPress={() => onChange(at.later)} />
    </View>
  );
}
