import { getStart } from '@/api/start';
import { Card } from '@/components/Card';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { TotalRow } from '@/components/TotalRow';
import { text } from '@/en';
import { fullDay, rupees } from '@/format';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.start;

export default function StartingBalance() {
  const { data: start, failed, load, pull } = useLoad(getStart);
  if (!start || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen pull={pull} header={<TopBar title={words.title} />}>
      <Card>
        <Text color={colors.muted}>{words.day}</Text>
        <Text size="title">{fullDay(start.day)}</Text>
      </Card>
      <Card>
        <TotalRow name={words.money} value={rupees(start.money)} />
        <TotalRow name={words.oldDues} value={rupees(start.oldDues)} />
        {start.advance > 0 && <TotalRow name={words.advance} value={rupees(start.advance)} />}
      </Card>
      <Text color={colors.muted}>{words.note}</Text>
    </Screen>
  );
}
