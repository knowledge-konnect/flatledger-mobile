import { StyleSheet, View } from 'react-native';
import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { isFirst } from '@/dates';
import { monthName, rupees } from '@/format';
import { flatNumbers, toSetup } from '@/setup/draft';
import { type StepProps, StepScreen } from '@/setup/StepScreen';
import { colors } from '@/theme';

const words = text.setup.dues;

export function DuesStep({ draft, change, next, back }: StepProps) {
  const total = toSetup(draft).oldDues.reduce((sum, due) => sum + due.amount, 0);
  return (
    <StepScreen
      step="dues"
      back={back}
      title={words.title}
      body={isFirst(draft.firstDay) ? words.body(monthName(draft.firstDay)) : words.bodyToday}
      footer={<Button title={total ? words.next(rupees(total)) : words.none} kind={total ? 'main' : 'outline'} onPress={next} />}
    >
      <Card>
        {flatNumbers(draft).map((flat, i) => (
          <View key={flat} style={[styles.row, i > 0 && styles.line]}>
            <Text size="strong" style={{ flex: 1 }}>
              {text.flat(flat)}
            </Text>
            <AmountInput small label={words.label(flat)} value={draft.dues[flat] || null} onChange={(due) => change({ dues: { ...draft.dues, [flat]: due ?? 0 } })} />
          </View>
        ))}
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  line: { paddingTop: 8, borderTopWidth: 1, borderColor: colors.border },
});
