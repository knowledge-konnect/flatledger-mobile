import { getDeleted } from '@/api/deleted';
import { Loading } from '@/components/Loading';
import { MoneyList } from '@/components/MoneyList';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { typeIcon } from '@/components/typeIcon';
import { text } from '@/en';
import { fullDay } from '@/format';
import { HandCoinsIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.deletedEntries;

// Helps to find why a balance changed
export default function DeletedScreen() {
  const { data, failed, load, pull } = useLoad(getDeleted);
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen pull={pull} header={<TopBar title={words.title} />}>
      <Text color={colors.muted}>{data.length ? words.note : words.empty}</Text>
      <MoneyList
        items={data.map(({ title, note, date, amount, out, type, on, by }, i) => ({
          id: String(i),
          icon: out ? typeIcon(type) : HandCoinsIcon,
          title,
          note: [fullDay(date), note].filter(Boolean).join(', '),
          more: on && words.deleted(fullDay(on), by),
          amount,
          sign: out ? '−' : '+',
          green: false,
        }))}
      />
    </Screen>
  );
}
