import { type Href, router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { type Entry, getHome } from '@/api/home';
import { Card } from '@/components/Card';
import { DeletionNotice } from '@/components/DeletionNotice';
import { DuePill } from '@/components/DuePill';
import { Loading } from '@/components/Loading';
import { MoneyGraph } from '@/components/MoneyGraph';
import { MoneyList } from '@/components/MoneyList';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { PaidFlats } from '@/components/PaidFlats';
import { NextTask } from '@/components/NextTask';
import { QuickActions } from '@/components/QuickActions';
import { Rupees } from '@/components/Rupees';
import { Screen } from '@/components/Screen';
import { ShareReminder } from '@/components/ShareReminder';
import { Text } from '@/components/Text';
import { typeIcon } from '@/components/typeIcon';
import { addDays, daysUntil, dueDate, today } from '@/dates';
import { text } from '@/en';
import { day, monthName, rupees, shortDay, updated } from '@/format';
import { CaretRightIcon, CurrencyInrIcon, HandCoinsIcon } from '@/icons';
import { homeName } from '@/saved';
import { colors, radius, space, status } from '@/theme';
import { useLoad } from '@/useLoad';
import { useMonth } from '@/useMonth';

const words = text.home;

const pathOf = ({ flat, expense }: Entry): Href => {
  if (flat) return `/flat/${flat.id}`;
  if (!expense) return '/income';
  return canEdit() ? `/expense/edit?id=${expense.id}&month=${expense.date.slice(0, 7)}` : '/expenses';
};

export default function Home() {
  const [month, setMonth] = useMonth();
  const { data: home, oldFrom, failed, load, pull } = useLoad(useCallback(() => getHome(month), [month]), month ? undefined : homeName);
  if (!home || failed) return <Loading shape="home" failed={failed} retry={load} />;
  const isNow = home.month === today().slice(0, 7); // reminders are only for this month
  const paid = home.flats.filter((flat) => flat.state === 'paid').length;
  const { trial, ended, endsOn } = home.plan;
  const daysLeft = endsOn && daysUntil(endsOn);
  const planNote = ended ? text.plan.hasEnded : typeof daysLeft === 'number' && daysLeft <= 7 && text.plan.endsSoon(trial, daysLeft);
  return (
    <Screen
      inTabs
      pull={pull}
      top={
        <>
          <View>
            <Text size="heading" color={colors.white} accessibilityRole="header" numberOfLines={2}>
              {home.society}
            </Text>
            <View style={styles.month}>
              <MonthSwitcher at={home} color={colors.white} onChange={setMonth} />
            </View>
            {oldFrom && (
              <Text size="small" color={colors.mint}>
                {updated(oldFrom)}
              </Text>
            )}
          </View>
          {isNow && planNote && (
            <Pressable accessibilityRole="button" onPress={() => router.push('/plan')} style={({ pressed }) => [styles.plan, pressed && { opacity: 0.6 }]}>
              <Text size="strong" color={status.due.text} style={{ flex: 1 }}>
                {planNote}
              </Text>
              <Text size="strong" color={colors.green}>
                {text.plan.see}
              </Text>
            </Pressable>
          )}
          <View style={styles.flats}>
            <Text size="title" color={colors.white}>
              {paid === home.flats.length ? words.allPaid : words.flatsPaid(paid, home.flats.length)}
            </Text>
            <PaidFlats flats={home.flats} month={home.month} />
            <Pressable accessibilityRole="button" onPress={() => router.navigate(`/payments?month=${home.month}`)} style={styles.amounts}>
              <Amount name={words.received(monthName(home.month))} amount={home.received} />
              <Amount name={words.due} amount={home.due} />
            </Pressable>
          </View>
          {isNow && (
            <View style={{ gap: space.m }}>
              {home.billed > 0 && paid < home.flats.length && <DuePill date={dueDate(home.month, home.dueDay)} />}
              <NextTask home={home} />
            </View>
          )}
        </>
      }
    >
      <QuickActions />

      {isNow && <DeletionNotice date={home.deletionDate} />}

      {isNow && <ShareReminder months={home.months} />}

      <Card>
        <View style={styles.money}>
          <View style={styles.coin}>
            <CurrencyInrIcon size={26} color={colors.goldText} weight="bold" />
          </View>
          <View style={{ flex: 1 }}>
            <Text color={colors.muted}>{isNow ? words.moneyLeft : words.moneyLeftOn(day(addDays(`${home.month}-01`, -1, 1)))}</Text>
            <Rupees size="hero" numberOfLines={1} adjustsFontSizeToFit amount={home.moneyLeft} />
          </View>
        </View>
        <View>
          <Line name={words.spent(monthName(home.month))} amount={home.spent} note={home.spentBefore === undefined ? undefined : words.spentBefore(rupees(home.spentBefore), monthName(addDays(`${home.month}-01`, 0, -1)))} href={`/expenses?month=${home.month}`} />
          <Line name={words.otherIncome} amount={home.otherIncome} href={`/income?month=${home.month}`} />
        </View>
      </Card>

      {home.months.length > 1 && <MoneyGraph months={home.months} />}

      {home.latest.length > 0 && (
        <>
          <Text size="strong" accessibilityRole="header">
            {words.latest}
          </Text>
          <MoneyList
            items={home.latest.map(({ date, amount, flat, expense }, i) => ({
              id: String(i),
              icon: expense ? typeIcon(expense.type) : HandCoinsIcon,
              title: expense?.name ?? (flat ? text.flat(flat.number) : words.otherIncome),
              note: [shortDay(date), expense?.vendor, expense?.note].filter(Boolean).join(', '),
              amount,
              sign: expense ? '−' : '+',
            }))}
            onPress={(id) => router.push(pathOf(home.latest[Number(id)]))}
          />
        </>
      )}
    </Screen>
  );
}

function Amount({ name, amount }: { name: string; amount: number }) {
  return (
    <View style={{ flexGrow: 1 }}>
      <Text color={colors.mint}>{name}</Text>
      <Rupees size="heading" color={colors.white} amount={amount} />
    </View>
  );
}

function Line({ name, note, amount, href }: { name: string; note?: string; amount: number; href: Href }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate(href)} style={({ pressed }) => [styles.line, pressed && { opacity: 0.6 }]}>
      <View style={{ flex: 1 }}>
        <Text>{name}</Text>
        {note && (
          <Text size="small" color={colors.muted}>
            {note}
          </Text>
        )}
      </View>
      <Text size="strong">{rupees(amount)}</Text>
      <CaretRightIcon size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plan: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.m, paddingVertical: space.s, borderRadius: radius.m, backgroundColor: colors.card },
  month: { flexDirection: 'row', marginLeft: -space.m },
  flats: { gap: space.m, paddingBottom: space.s },
  money: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingBottom: space.xs },
  coin: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 26, backgroundColor: colors.goldBack },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  line: { minHeight: 52, paddingVertical: space.xs, flexDirection: 'row', alignItems: 'center', gap: space.s, borderTopWidth: 1, borderColor: colors.border },
});
