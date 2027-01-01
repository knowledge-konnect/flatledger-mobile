import { useState } from 'react';
import { ApiError } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { shareExcel } from '@/excel';
import { monthYear } from '@/format';
import { FileXlsIcon } from '@/icons';
import { save } from '@/saved';
import { colors } from '@/theme';

const words = text.excel;

// The month, or its whole year from April to March, as an Excel file
export function ExcelCard({ society, month }: { society: string; month: string }) {
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');
  const [year, monthNumber] = month.split('-').map(Number);
  const yearEnd = monthNumber > 3 ? year + 1 : year; // the API names a year by its last month

  async function share(path: string, name: string) {
    setBusy(path);
    setProblem('');
    try {
      await shareExcel(path, `${society} ${name}`);
      save('shared', month);
    } catch (error) {
      setProblem((error instanceof ApiError && error.message) || words.failed);
    } finally {
      setBusy('');
    }
  }

  const button = (title: string, path: string, name: string) => (
    <Button title={title} icon={FileXlsIcon} kind="small" busy={busy === path} disabled={!!busy && busy !== path} onPress={() => share(path, name)} />
  );

  return (
    <Card>
      <Text size="strong" accessibilityRole="header">
        {words.title}
      </Text>
      <Text color={colors.muted}>{words.note}</Text>
      {button(monthYear(month), `/reports/download/monthly?year=${year}&month=${monthNumber}`, monthYear(month))}
      {button(words.year(yearEnd), `/reports/download/yearly?year=${yearEnd}&yearType=financial`, words.year(yearEnd))}
      {problem !== '' && (
        <Text color={colors.red} accessibilityLiveRegion="polite">
          {problem}
        </Text>
      )}
    </Card>
  );
}
