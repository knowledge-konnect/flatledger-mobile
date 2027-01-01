import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getReport } from '@/api/report';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExcelCard } from '@/components/ExcelCard';
import { FlatNumber } from '@/components/FlatNumber';
import { Loading } from '@/components/Loading';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SpendBars } from '@/components/SpendBars';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { TotalRow } from '@/components/TotalRow';
import { addDays, today } from '@/dates';
import { text } from '@/en';
import { day, rupees } from '@/format';
import { ShareNetworkIcon } from '@/icons';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.report;

export default function ReportScreen() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const { data: report, failed, load, pull } = useLoad(useCallback(() => getReport(month), [month]));
  if (!report || failed) return <Loading shape="details" failed={failed} retry={load} />;
  const { society, month: shown, start, maintenance, otherIncome, spent, left, spentOn, toPay, flats, flatsPaid } = report;

  return (
    <Screen
      pull={pull}
      top={
        <View>
          <Text color={colors.mint}>{report.month === today().slice(0, 7) ? words.left : text.home.moneyLeftOn(day(addDays(`${report.month}-01`, -1, 1)))}</Text>
          <Text size="hero" color={colors.white}>
            {rupees(left)}
          </Text>
        </View>
      }
      header={
        <TopBar title={words.title} color={colors.white}>
          <MonthSwitcher at={report} color={colors.white} onChange={(value) => router.setParams({ month: value })} />
        </TopBar>
      }
      footer={<Button title={words.share} icon={ShareNetworkIcon} onPress={() => router.push(`/share?month=${report.month}`)} />}
    >
      <Card>
        <TotalRow name={words.start} value={rupees(start)} />
        <TotalRow name={words.maintenance} value={`+ ${rupees(maintenance)}`} />
        <TotalRow name={words.otherIncome} value={`+ ${rupees(otherIncome)}`} />
        <TotalRow name={words.spent} value={`− ${rupees(spent)}`} />
      </Card>
      <Card>
        <Text size="strong" accessibilityRole="header">
          {text.home.flatsPaid(flatsPaid, flats)}
        </Text>
        <ProgressBar part={flatsPaid} total={flats} color={colors.gold} />
        {toPay.length > 0 && (
          <Text size="small" color={colors.muted}>
            {text.home.due}
          </Text>
        )}
        {toPay.map(({ id, number, owner, amount }) => (
          <View key={id} style={styles.flat}>
            <FlatNumber number={number} />
            <Text numberOfLines={1} style={{ flex: 1 }}>
              {owner}
            </Text>
            <Text size="strong">{rupees(amount)}</Text>
          </View>
        ))}
      </Card>
      <Card>
        <Text size="strong" accessibilityRole="header">
          {words.spentOn}
        </Text>
        {spentOn.length === 0 && <Text color={colors.muted}>{text.expenses.empty}</Text>}
        <SpendBars items={spentOn} />
      </Card>
      {canEdit() && <ExcelCard society={society} month={shown} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flat: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.m },
});
