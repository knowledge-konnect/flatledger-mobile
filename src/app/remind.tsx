import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { FlatNumber } from '@/components/FlatNumber';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { text } from '@/en';
import { monthName, rupees } from '@/format';
import { CheckCircleIcon, ShareNetworkIcon } from '@/icons';
import { box, colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.remind;
const getThisMonth = () => getMaintenance();

export default function Remind() {
  const [opened, setOpened] = useState<string[]>([]);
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
      {flats.length > 0 && (
        <View style={styles.list}>
          {flats.map((flat, i) => (
            <View key={flat.id} style={[styles.row, i > 0 && styles.line]}>
              <FlatNumber number={flat.number} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text size="strong" numberOfLines={1} adjustsFontSizeToFit>
                  {rupees(flat.toPay)}
                </Text>
                <Text size="small" color={colors.muted} numberOfLines={1}>
                  {flat.owner || text.payments.noName}
                </Text>
              </View>
              {opened.includes(flat.id) && (
                <View accessible accessibilityLabel={words.opened}>
                  <CheckCircleIcon size={24} color={colors.green} weight="fill" />
                </View>
              )}
              {flat.phone || flat.tenantPhone ? (
                <WhatsAppButton small title={words.send} label={words.sendTo(flat.number)} flat={flat} message={message(flat)} onOpened={() => setOpened([...opened, flat.id])} />
              ) : canEdit() && (
                <Button title={words.addPhone} label={words.addPhoneTo(flat.number)} kind="small" onPress={() => router.push(`/flat/edit?id=${flat.id}`)} />
              )}
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: box,
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
