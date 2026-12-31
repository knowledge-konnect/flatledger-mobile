import { CheckCircleIcon, CircleIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { today } from '@/dates';
import { text } from '@/en';
import { fullDay } from '@/format';
import { firstOfMonth } from '@/setup/draft';
import { type StepProps, StepScreen } from '@/setup/StepScreen';
import { colors, radius, space } from '@/theme';

const words = text.setup.start;

export function StartStep({ draft, change, next, back }: StepProps) {
  const options = [
    { day: firstOfMonth(), title: fullDay(firstOfMonth()), note: words.first },
    { day: today(), title: text.today(fullDay(today())), note: words.today },
  ].filter((option, i) => !i || option.day !== firstOfMonth()); // on the 1st both are the same

  // Money and dues belong to the day, so another day asks for them again
  const choose = (firstDay: string) => firstDay !== draft.firstDay && change({ firstDay, money: null, dues: {}, editing: false });

  return (
    <StepScreen step="start" back={back} title={words.title} body={words.body} footer={<Button title={text.next} onPress={next} />}>
      <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
        {options.map(({ day, title, note }) => {
          const on = day === draft.firstDay;
          const Icon = on ? CheckCircleIcon : CircleIcon;
          return (
            <Pressable key={day} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => choose(day)} style={[styles.option, on && styles.on]}>
              <Icon size={26} color={on ? colors.green : colors.muted} weight={on ? 'fill' : 'regular'} />
              <View style={{ flex: 1 }}>
                <Text size="strong">{title}</Text>
                <Text size="small" color={colors.muted}>
                  {note}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', gap: space.m, padding: 16, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.m, backgroundColor: colors.card },
  on: { borderColor: colors.green, backgroundColor: colors.mint },
});
