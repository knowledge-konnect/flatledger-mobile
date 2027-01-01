import { StyleSheet, View } from 'react-native';
import type { FlatDetails } from '@/api/flats';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { monthYear, shortMonth } from '@/format';
import { CheckIcon } from '@/icons';
import { colors, fonts, space } from '@/theme';

// The last months of a flat, oldest first: gold with a tick when paid, empty when not
export function MonthMarks({ months }: { months: FlatDetails['months'] }) {
  return (
    <Card>
      <Text size="strong" accessibilityRole="header">
        {text.flatDetails.months}
      </Text>
      <View style={styles.row}>
        {months.map(({ month, state }) => (
          <View key={month} accessible accessibilityLabel={`${monthYear(month)}, ${text.home.states[state]}`} style={styles.month}>
            <View style={[styles.mark, state === 'paid' && styles.paid]}>
              {state === 'paid' && <CheckIcon size={18} color={colors.goldInk} weight="bold" />}
              {state === 'partPaid' && <View style={styles.part} />}
            </View>
            <Text size="small" maxFontSizeMultiplier={1.1} color={state === 'paid' ? colors.muted : colors.text} style={state !== 'paid' && { fontFamily: fonts.semibold }}>
              {shortMonth(month)}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s, paddingTop: space.xs },
  month: { flex: 1, maxWidth: 64, alignItems: 'center', gap: space.xs },
  mark: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.fieldBorder, borderRadius: 10, overflow: 'hidden' },
  paid: { borderColor: colors.gold, backgroundColor: colors.gold },
  part: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', backgroundColor: colors.gold },
});
