import { StyleSheet } from 'react-native';
import { Bouncy } from '@/components/Bouncy';
import { Text } from '@/components/Text';
import { CheckIcon } from '@/icons';
import { colors, fonts, radius, space } from '@/theme';

// One of a few to pick from. The chosen one is green with a tick.
export function Chip({ title, on, small = false, onPress }: { title: string; on: boolean; small?: boolean; onPress: () => void }) {
  return (
    <Bouncy accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress} style={[styles.chip, on && styles.on]}>
      {on && <CheckIcon size={16} color={colors.white} weight="bold" />}
      <Text size={small ? 'small' : 'body'} color={on ? colors.white : colors.text} style={[styles.title, on && { fontFamily: fonts.semibold }]}>
        {title}
      </Text>
    </Bouncy>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: space.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.green },
  title: { flexShrink: 1, textAlign: 'center' },
});
