import { router } from 'expo-router';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { SendList } from '@/components/SendList';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { monthName, rupees } from '@/format';
import { ShareNetworkIcon } from '@/icons';
import { colors } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.remind;
const getThisMonth = () => getMaintenance();

export default function Remind() {
  const { data, failed, load, pull } = useLoad(getThisMonth);
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const flats = data.flats.filter((flat) => flat.toPay > 0);

  const message = (flat: MonthFlat) => (name: string) => words.message({ name, flat: flat.number, amount: rupees(flat.toPay), month: monthName(data.month), society: data.society });

  return (
    <Screen pull={pull} header={<TopBar title={words.title} />}>
      {flats.length ? (
        <Text color={colors.muted}>{words.body}</Text>
      ) : (
        <Empty picture={require('../../assets/pictures/thank-you.png')} title={text.payments.empty.toPay}>
          <Button title={text.nextTask.share} icon={ShareNetworkIcon} onPress={() => router.push(`/share?month=${data.month}`)} />
        </Empty>
      )}
      {flats.length > 0 && <SendList flats={flats} amount={(flat) => flat.toPay} message={message} />}
    </Screen>
  );
}
