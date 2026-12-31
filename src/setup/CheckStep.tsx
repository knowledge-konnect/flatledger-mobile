import { InfoIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import { finishSetup } from '@/api/setup';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SaveFooter } from '@/components/SaveFooter';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { addDays, isFirst } from '@/dates';
import { day, fullDay, monthName, rupees } from '@/format';
import { openApp } from '@/openApp';
import { clearDraft, firstOfMonth, type StepName, toSetup } from '@/setup/draft';
import { type StepProps, StepScreen } from '@/setup/StepScreen';
import { colors, space } from '@/theme';
import { useSave } from '@/useSave';

const words = text.setup.check;

export function CheckStep({ draft, change, back }: StepProps) {
  const saving = useSave();
  const setup = toSetup(draft);
  const owed = setup.oldDues.reduce((sum, due) => sum + due.amount, 0);
  // Accounts that start in the middle of a month get their first bills next month
  const month = monthName(isFirst(setup.firstDay) ? setup.firstDay : addDays(firstOfMonth(), 0, 1));

  const lines = [
    { step: 'amount' as StepName, title: words.amount, value: rupees(setup.monthlyAmount), note: words.dueDay(setup.dueDay) },
    { step: 'flats' as StepName, title: words.flats, value: String(setup.flats.length), note: words.range(setup.flats) },
    { step: 'start' as StepName, title: words.start, value: fullDay(setup.firstDay), note: words.startNote },
    { step: 'money' as StepName, title: words.money(day(setup.firstDay)), value: rupees(setup.money), note: words.bankAndCash },
    { step: 'dues' as StepName, title: words.dues, value: rupees(owed), note: setup.oldDues.length ? setup.oldDues.map((due) => due.flat).join(', ') : words.noDues },
  ];

  const start = () =>
    saving.run(
      () => finishSetup(setup, (saved) => change({ saved, extra: setup.flats.filter((flat) => !saved.includes(flat)) })),
      () => clearDraft().finally(() => openApp('/ready')),
    );

  return (
    <StepScreen
      step="check"
      back={back}
      title={words.title}
      body={words.body}
      footer={<SaveFooter saving={saving} title={words.go} onPress={start} />}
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
        <Text style={{ flex: 1 }}>{(isFirst(setup.firstDay) ? words.note : words.noteLater)(month, rupees(setup.monthlyAmount))}</Text>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  note: { flexDirection: 'row', gap: space.s },
});
