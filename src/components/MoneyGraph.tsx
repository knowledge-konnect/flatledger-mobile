import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { MonthMoney } from '@/api/home';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { monthName, monthYear, rupees, shortMonth } from '@/format';
import { colors, space } from '@/theme';

const words = text.graph;
const height = 120;

// Money in and out of the last months, oldest first. Touch a month to see its amounts.
export function MoneyGraph({ months }: { months: MonthMoney[] }) {
  const [touched, setTouched] = useState<string>();
  const at = months.find(({ month }) => month === touched) ?? months[months.length - 1];
  const most = Math.max(1, ...months.flatMap(({ came, went }) => [came, went]));
  const bar = (amount: number, color: string) => <View style={[styles.bar, { height: Math.max(3, (amount / most) * height), backgroundColor: color }]} />;

  return (
    <Card>
      <Text size="strong" accessibilityRole="header">
        {words.title}
      </Text>
      <Text color={colors.muted}>{monthYear(at.month)}</Text>
      <View style={styles.amounts}>
        <Amount name={words.came} amount={at.came} color={colors.progress} />
        <Amount name={words.went} amount={at.went} color={colors.muted} />
      </View>
      <View accessibilityRole="radiogroup" style={styles.months}>
        {months.map(({ month, came, went }) => {
          const on = month === at.month;
          return (
            <Pressable
              key={month}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={words.month(monthYear(month), rupees(came), rupees(went))}
              onPress={() => setTouched(month)}
              style={[styles.month, on && { backgroundColor: colors.mint }]}
            >
              <View style={styles.bars}>
                {bar(came, colors.progress)}
                {bar(went, colors.muted)}
              </View>
              <Text size="small" maxFontSizeMultiplier={1.1} color={on ? colors.green : colors.muted}>
                {shortMonth(month)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Button title={words.report(monthName(at.month))} kind="small" onPress={() => router.push(`/report?month=${at.month}`)} />
    </Card>
  );
}

function Amount({ name, amount, color }: { name: string; amount: number; color: string }) {
  return (
    <View style={{ flexGrow: 1 }}>
      <View style={styles.name}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text color={colors.muted}>{name}</Text>
      </View>
      <Text size="heading">{rupees(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  dot: { width: 12, height: 12, borderRadius: 4 },
  months: { flexDirection: 'row', gap: 2, marginVertical: space.s },
  month: { flex: 1, maxWidth: 88, alignItems: 'center', gap: space.xs, paddingTop: space.s, paddingBottom: space.xs, borderRadius: 10 },
  bars: { height, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 13, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
});
