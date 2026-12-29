import { CaretLeftIcon, CaretRightIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { addDays } from '@/dates';
import { text } from '@/en';
import { fullDay, monthYear } from '@/format';
import { colors } from '@/theme';

type Props = { value: string; first: string; last: string; onChange: (day: string) => void };

export function Calendar({ value, first, last, onChange }: Props) {
  const [start, setStart] = useState(`${value.slice(0, 7)}-01`); // first day of the month on screen
  const next = addDays(start, 0, 1);
  const [year, month] = start.split('-').map(Number);
  const blanks = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: Number(addDays(next, -1).slice(8)) }, (_, i) => addDays(start, i));

  return (
    <View>
      <View style={styles.top}>
        <IconButton icon={CaretLeftIcon} label={text.earlierMonth} disabled={start <= first} onPress={() => setStart(addDays(start, 0, -1))} />
        <Text size="strong">{monthYear(start)}</Text>
        <IconButton icon={CaretRightIcon} label={text.laterMonth} disabled={next > last} onPress={() => setStart(next)} />
      </View>
      <View style={styles.grid}>
        {text.weekdays.map((name) => (
          <Text key={name} size="small" color={colors.muted} style={styles.cell}>
            {name}
          </Text>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <View key={i} style={styles.cell} />
        ))}
        {days.map((day) => {
          const on = day === value;
          const off = day < first || day > last;
          return (
            <Pressable key={day} accessibilityRole="button" accessibilityLabel={fullDay(day)} accessibilityState={{ selected: on, disabled: off }} disabled={off} onPress={() => onChange(day)} style={styles.cell}>
              <View style={[styles.day, on && { backgroundColor: colors.green }]}>
                <Text size={on ? 'strong' : 'body'} color={on ? colors.white : off ? colors.dot : colors.text}>
                  {Number(day.slice(8))}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, minHeight: 44, alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
