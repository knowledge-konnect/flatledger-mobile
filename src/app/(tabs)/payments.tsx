import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { Loading } from '@/components/Loading';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { matches, SearchBox } from '@/components/SearchBox';
import { pullDown } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { rupees, shortDay } from '@/format';
import { CaretRightIcon, CheckCircleIcon, ShareNetworkIcon } from '@/icons';
import { box, colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.payments;

type List = 'toPay' | 'paid';

export default function Payments() {
  const { show } = useLocalSearchParams<{ show?: List }>();
  const [month, setMonth] = useState<string>(); // this month when empty
  const [search, setSearch] = useState('');
  const { data, failed, load, pull } = useLoad(useCallback(() => getMaintenance(month), [month]), month ? undefined : 'payments');
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const lists = {
    toPay: data.flats.filter((flat) => flat.state !== 'paid'),
    paid: data.flats.filter((flat) => flat.state === 'paid'),
  };
  const amounts = {
    toPay: lists.toPay.reduce((sum, flat) => sum + flat.toPay, 0),
    paid: lists.paid.reduce((sum, flat) => sum + flat.paid, 0),
  };
  const open = show ?? (lists.toPay.length ? 'toPay' : 'paid');

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <TopBar tab title={words.title}>
        <MonthSwitcher at={data} onChange={setMonth} />
      </TopBar>
      <View style={styles.top}>
        <View style={styles.tabs}>
          {(['toPay', 'paid'] as const).map((name) => {
            const on = name === open;
            return (
              <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => router.setParams({ show: name })} style={[styles.tab, on && styles.tabOn]}>
                <Text size="strong" color={on ? colors.white : colors.text}>
                  {words[name](lists[name].length)}
                </Text>
                <Text color={on ? colors.mint : colors.muted} numberOfLines={1} adjustsFontSizeToFit>
                  {rupees(amounts[name])}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {data.flats.length > 12 && <SearchBox value={search} onChange={setSearch} />}
      </View>
      <FlatList
        data={lists[open].filter((flat) => matches(search, flat.number, flat.owner))}
        keyExtractor={(flat) => flat.id}
        keyboardShouldPersistTaps="handled"
        refreshControl={pullDown(pull)}
        ListEmptyComponent={
          search || open === 'paid' || !data.flats.length ? (
            <Text style={styles.empty}>{search ? text.nothingFound : data.flats.length ? words.empty.paid : words.empty.all}</Text>
          ) : (
            <Empty picture={require('../../../assets/pictures/thank-you.png')} title={words.empty.toPay}>
              <Button title={text.nextTask.share} icon={ShareNetworkIcon} onPress={() => router.push(`/share?month=${data.month}`)} />
            </Empty>
          )
        }
        style={styles.list}
        renderItem={({ item }) => <Row flat={item} />}
      />
    </SafeAreaView>
  );
}

function Row({ flat }: { flat: MonthFlat }) {
  const { id, number, owner, state, paid, oldDues, toPay, advance, paidOn, receipt } = flat;
  const done = state === 'paid';
  const note = [state === 'partPaid' && words.paidSoFar(rupees(paid)), oldDues > 0 && words.oldDues(rupees(oldDues)), advance > 0 && words.advance(rupees(advance))].filter(Boolean).join(', ');
  const open = () => router.push(done && receipt ? `/receipt/${receipt}` : canEdit() && !done ? `/pay/${id}` : `/flat/${id}`);
  return (
    <Pressable accessibilityRole="button" onPress={open} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.mint }]}>
      <View style={styles.number}>
        <Text size="strong" color={colors.green}>
          {number}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text>{owner || words.noName}</Text>
        {note !== '' && (
          <Text size="small" color={colors.muted}>
            {note}
          </Text>
        )}
      </View>
      {done ? (
        <>
          <Text color={colors.green}>{paidOn && shortDay(paidOn)}</Text>
          <CheckCircleIcon size={24} color={colors.green} weight="fill" />
        </>
      ) : (
        <>
          <Text size="strong">{rupees(toPay)}</Text>
          <CaretRightIcon size={18} color={colors.muted} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  top: { gap: space.m, paddingHorizontal: space.l, paddingBottom: space.m },
  tabs: { flexDirection: 'row', gap: space.s },
  tab: { flex: 1, minHeight: 68, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: space.s, borderRadius: radius.m, backgroundColor: colors.card, boxShadow: box.boxShadow },
  tabOn: { backgroundColor: colors.deepGreen },
  list: { backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingVertical: space.s, borderBottomWidth: 1, borderColor: colors.border },
  number: { minWidth: 52, maxWidth: 96, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.s, borderRadius: radius.s, backgroundColor: colors.mint },
  empty: { padding: space.xl, textAlign: 'center' },
});
