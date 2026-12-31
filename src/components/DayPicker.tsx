import { CalendarBlankIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { getSociety } from '@/api/society';
import { Calendar } from '@/components/Calendar';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { today } from '@/dates';
import { text } from '@/en';
import { fullDay } from '@/format';
import { colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';

// Today or an earlier day, but not before the society joined FlatLedger
export function DayPicker({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { data: society } = useLoad(getSociety);
  const [open, setOpen] = useState(false);
  const shown = value === today() ? text.today(fullDay(value)) : fullDay(value);
  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${shown}`} onPress={() => setOpen(true)} style={styles.box}>
        <Text size="strong" style={{ flex: 1 }}>
          {shown}
        </Text>
        <CalendarBlankIcon size={24} color={colors.green} />
      </Pressable>
      <Sheet title={label} open={open} close={() => setOpen(false)}>
        <Calendar
          value={value}
          first={society?.firstDay ?? today()}
          last={today()}
          onChange={(day) => {
            onChange(day);
            setOpen(false);
          }}
        />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.fieldBorder, borderRadius: radius.m, backgroundColor: colors.card },
});
