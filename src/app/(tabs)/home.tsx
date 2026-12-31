import { type Href, router } from 'expo-router';
import { CaretRightIcon } from '@/icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { getHome } from '@/api/home';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DeletionNotice } from '@/components/DeletionNotice';
import { Loading } from '@/components/Loading';
import { NextTask } from '@/components/NextTask';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { Windows } from '@/components/Windows';
import { daysUntil } from '@/dates';
import { text } from '@/en';
import { monthName, monthYear, rupees, updated } from '@/format';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.home;

export default function Home() {
  const { data: home, oldFrom, failed, load, pull } = useLoad(getHome, 'home');
  if (!home || failed) return <Loading failed={failed} retry={load} />;
  const { trial, ended, endsOn } = home.plan;
  const daysLeft = endsOn && daysUntil(endsOn);
  const planNote = ended ? text.plan.hasEnded : typeof daysLeft === 'number' && daysLeft <= 7 && text.plan.endsSoon(trial, daysLeft);
  return (
    <Screen inTabs pull={pull}>
      <View>
        <Text size="heading" accessibilityRole="header">
          {home.society}
        </Text>
        <Text color={colors.muted}>{[monthYear(home.month), oldFrom && updated(oldFrom)].filter(Boolean).join(', ')}</Text>
        {planNote && <Text color={colors.red}>{planNote}</Text>}
      </View>

      <DeletionNotice date={home.deletionDate} />

      <Card dark>
        <Pressable accessibilityRole="button" onPress={() => router.navigate('/payments')} style={styles.flats}>
          <Text size="title" color={colors.white}>
            {words.flatsPaid(home.paid.filter(Boolean).length, home.paid.length)}
          </Text>
          <Windows paid={home.paid} />
          <View style={styles.amounts}>
            <Amount name={words.received} amount={home.received} />
            <Amount name={words.due} amount={home.due} />
          </View>
        </Pressable>
        <NextTask home={home} />
      </Card>

      <Card>
        <Text color={colors.muted}>{words.moneyLeft}</Text>
        <Text size="hero">{rupees(home.moneyLeft)}</Text>
        <View>
          <Line name={words.spent(monthName(home.month))} amount={home.spent} href="/expenses" />
          <Line name={words.otherIncome} amount={home.otherIncome} href="/income" />
        </View>
        <Button title={words.report} kind="small" onPress={() => router.push('/report')} />
      </Card>
    </Screen>
  );
}

function Amount({ name, amount }: { name: string; amount: number }) {
  return (
    <View style={{ flexGrow: 1 }}>
      <Text color={colors.mint}>{name}</Text>
      <Text size="heading" color={colors.white}>
        {rupees(amount)}
      </Text>
    </View>
  );
}

function Line({ name, amount, href }: { name: string; amount: number; href: Href }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate(href)} style={styles.line}>
      <Text style={{ flex: 1 }}>{name}</Text>
      <Text size="strong">{rupees(amount)}</Text>
      <CaretRightIcon size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flats: { gap: space.m, paddingBottom: space.s },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  line: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.s, borderTopWidth: 1, borderColor: colors.border },
});
