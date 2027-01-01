import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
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
import { TotalRow } from '@/components/TotalRow';
import { text } from '@/en';
import { rupees } from '@/format';
import { ShareNetworkIcon } from '@/icons';
import { colors } from '@/theme';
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
        <TotalRow name={words.start} value={rupees(start)} />
        <TotalRow name={words.maintenance} value={`+ ${rupees(maintenance)}`} />
        <TotalRow name={words.otherIncome} value={`+ ${rupees(otherIncome)}`} />
        <TotalRow name={words.spent} value={`− ${rupees(spent)}`} />
        <TotalRow last name={words.left} value={rupees(left)} />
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
          <TotalRow key={id} name={[number, owner].filter(Boolean).join('  ')} value={rupees(amount)} />
        ))}
      </Card>
      {canEdit() && <ExcelCard society={society} month={shown} />}
    </Screen>
  );
}
