import { InfoIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import { finishSetup } from '@/api/setup';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SaveFooter } from '@/components/SaveFooter';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { rupees } from '@/format';
import { openApp } from '@/openApp';
import { clearDraft, toSetup } from '@/setup/draft';
import { type StepProps, StepScreen } from '@/setup/StepScreen';
import { colors, space } from '@/theme';
import { useSave } from '@/useSave';

const words = text.setup.check;

export function CheckStep({ draft, change, back }: StepProps) {
  const saving = useSave();
  const setup = toSetup(draft);
  const owed = setup.oldDues.reduce((sum, due) => sum + due.amount, 0);
  const month = text.months[new Date().getMonth()];

  const lines = [
    { step: 1, title: words.amount, value: rupees(setup.monthlyAmount), note: words.dueDay(setup.dueDay) },
    { step: 2, title: words.flats, value: String(setup.flats.length), note: words.range(setup.flats) },
    { step: 3, title: words.money, value: rupees(setup.moneyToday), note: words.bankAndCash },
    { step: 4, title: words.dues, value: rupees(owed), note: setup.oldDues.length ? setup.oldDues.map((due) => due.flat).join(', ') : words.noDues },
  ];

  const start = () =>
    saving.run(
      () => finishSetup(setup),
      () => clearDraft().finally(() => openApp('/ready')),
    );

  return (
    <StepScreen
      step={5}
      back={back}
      title={words.title}
      body={words.body}
      footer={<SaveFooter saving={saving} title={words.start} onPress={start} />}
    >
      {lines.map((line) => (
        <Card key={line.step}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text size="small" color={colors.muted}>
                {line.title}
              </Text>
              <Text size="amount">{line.value}</Text>
              <Text size="small" color={colors.muted}>
                {line.note}
              </Text>
            </View>
            <Button title={words.edit} label={`${words.edit} ${line.title}`} kind="small" onPress={() => change({ step: line.step, editing: true })} />
          </View>
        </Card>
      ))}
      <View style={styles.note}>
        <InfoIcon size={22} color={colors.green} />
        <Text style={{ flex: 1 }}>{words.note(month, rupees(setup.monthlyAmount))}</Text>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  note: { flexDirection: 'row', gap: space.s },
});
