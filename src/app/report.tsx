import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getReport } from '@/api/report';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExcelCard } from '@/components/ExcelCard';
import { Loading } from '@/components/Loading';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { Screen } from '@/components/Screen';
import { SpendBars } from '@/components/SpendBars';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { rupees } from '@/format';
import { ShareNetworkIcon } from '@/icons';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.report;

export default function ReportScreen() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const { data: report, failed, load, pull } = useLoad(useCallback(() => getReport(month), [month]));
  if (!report || failed) return <Loading failed={failed} retry={load} />;
  const { society, month: shown, start, maintenance, otherIncome, spent, left, spentOn, toPay, flats, flatsPaid } = report;

  return (
    <Screen
      pull={pull}
      header={
        <TopBar title={words.title}>
          <MonthSwitcher at={report} onChange={(value) => router.setParams({ month: value })} />
        </TopBar>
      }
      footer={<Button title={words.share} icon={ShareNetworkIcon} onPress={() => router.push(`/share?month=${report.month}`)} />}
    >
      <Card>
        <Row name={words.start} value={rupees(start)} />
        <Row name={words.maintenance} value={`+ ${rupees(maintenance)}`} />
        <Row name={words.otherIncome} value={`+ ${rupees(otherIncome)}`} />
        <Row name={words.spent} value={`− ${rupees(spent)}`} />
        <View style={[styles.row, styles.total]}>
          <Text size="strong" style={{ flex: 1 }}>
            {words.left}
          </Text>
          <Text size="title">{rupees(left)}</Text>
        </View>
      </Card>
      <Card>
        <Text size="strong" accessibilityRole="header">
          {words.spentOn}
        </Text>
        {spentOn.length === 0 && <Text color={colors.muted}>{text.expenses.empty}</Text>}
        <SpendBars items={spentOn} />
      </Card>
      <Card>
        <Text size="strong" accessibilityRole="header">
          {text.home.flatsPaid(flatsPaid, flats)}
        </Text>
        {toPay.length > 0 && (
          <Text size="small" color={colors.muted}>
            {text.home.due}
          </Text>
        )}
        {toPay.map(({ id, number, owner, amount }) => (
          <Row key={id} name={[number, owner].filter(Boolean).join('  ')} value={rupees(amount)} />
        ))}
      </Card>
      {canEdit() && <ExcelCard society={society} month={shown} />}
    </Screen>
  );
}

function Row({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={{ flex: 1 }}>{name}</Text>
      <Text size="strong">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: space.m },
  total: { paddingTop: space.s, borderTopWidth: 2, borderColor: colors.text },
});
