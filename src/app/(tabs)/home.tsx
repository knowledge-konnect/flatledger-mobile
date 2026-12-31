import { router } from 'expo-router';
import { BankIcon, HourglassIcon, ReceiptIcon, ShareNetworkIcon, WalletIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { getHome } from '@/api/home';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Loading } from '@/components/Loading';
import { NextTask } from '@/components/NextTask';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/StatTile';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { monthYear, rupees } from '@/format';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.home;

export default function Home() {
  const { data: home, failed, load } = useLoad(getHome);
  if (!home || failed) return <Loading failed={failed} retry={load} />;
  const flatsDue = home.flats - home.flatsPaid;
  return (
    <Screen inTabs>
      <View style={styles.row}>
        <View style={styles.name}>
          <Text size="heading" accessibilityRole="header">
            {home.society}
          </Text>
          <Text color={colors.muted}>{monthYear(home.month)}</Text>
        </View>
        <Button title={words.report} kind="small" icon={ShareNetworkIcon} onPress={() => router.push('/report')} />
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.navigate('/payments?show=all')}>
        <Card dark>
          <Text color={colors.mint}>{words.received}</Text>
          <Text size="hero" color={colors.white}>
            {rupees(home.received)}
            <Text color={colors.mint} style={{ letterSpacing: 0 }}>{words.ofTotal(rupees(home.billed))}</Text>
          </Text>
          <ProgressBar part={home.received} total={home.billed} track={colors.track} />
          <Text size="strong" color={colors.white}>
            {words.flatsPaid(home.flatsPaid, home.flats)}
          </Text>
        </Card>
      </Pressable>

      <NextTask home={home} />

      <View style={styles.tiles}>
        <StatTile title={words.due} amount={home.due} note={words.flats(flatsDue)} icon={HourglassIcon} onPress={() => router.navigate('/payments?show=toPay')} />
        <StatTile title={words.moneyLeft} amount={home.moneyLeft} note={words.bankAndCash} icon={WalletIcon} onPress={() => router.push('/report')} />
      </View>
      <View style={styles.tiles}>
        <StatTile title={words.spent} amount={home.spent} note={words.expenses(home.expenses)} icon={ReceiptIcon} onPress={() => router.navigate('/expenses')} />
        <StatTile title={words.otherIncome} amount={home.otherIncome} note={words.notMaintenance} icon={BankIcon} onPress={() => router.push('/income')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.m },
  tiles: { flexDirection: 'row', gap: space.m },
});
