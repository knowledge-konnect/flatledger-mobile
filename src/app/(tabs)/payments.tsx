import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { FilterPills } from '@/components/FilterPills';
import { FlatNumber } from '@/components/FlatNumber';
import { LinkRow } from '@/components/LinkRow';
import { Loading } from '@/components/Loading';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { matches, SearchBox } from '@/components/SearchBox';
import { Pill } from '@/components/Pill';
import { pullDown } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { flatPath } from '@/flatPath';
import { rupees, shortDay } from '@/format';
import { CaretRightIcon, ListChecksIcon, ShareNetworkIcon } from '@/icons';
import { box, colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';
import { useMonth } from '@/useMonth';

const words = text.payments;

type List = 'toPay' | 'paid';
type Filter = keyof typeof words.filters;

const fits = (flat: MonthFlat, filter: Filter) => filter === 'all' || (filter === 'partPaid' ? flat.state === 'partPaid' : flat.oldDues > 0);

export default function Payments() {
  const { show } = useLocalSearchParams<{ show?: List }>();
  const [month, setMonth] = useMonth();
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<Filter>('all');
  const { data, failed, load, pull } = useLoad(useCallback(() => getMaintenance(month), [month]), month ? undefined : 'payments');
  if (!data || failed) return <Loading shape="list" failed={failed} retry={load} />;
  const lists = {
    toPay: data.flats.filter((flat) => flat.state !== 'paid'),
    paid: data.flats.filter((flat) => flat.state === 'paid'),
  };
  const amounts = {
    toPay: lists.toPay.reduce((sum, flat) => sum + flat.toPay, 0),
    paid: lists.paid.reduce((sum, flat) => sum + flat.paid, 0),
  };
  const open = show ?? (lists.toPay.length ? 'toPay' : 'paid');
  // Only for flats that still have to pay, and only the ones that find something
  const filters = (['all', 'partPaid', 'oldDues'] as const).map((value) => ({ value, count: lists.toPay.filter((flat) => fits(flat, value)).length })).filter(({ count }) => count);
  const filter = open === 'toPay' && filters.some(({ value }) => value === chosen) ? chosen : 'all';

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
        {open === 'toPay' && filters.length > 1 && <FilterPills options={filters.map(({ value, count }) => ({ value, title: `${words.filters[value]} ${count}` }))} value={filter} onChange={setChosen} />}
        {open === 'toPay' && lists.toPay.length > 1 && !search && canEdit() && <LinkRow title={text.payMany.title} icon={ListChecksIcon} href={`/pay/many?month=${data.month}`} />}
      </View>
      <FlatList
        data={lists[open].filter((flat) => fits(flat, filter) && matches(search, flat.number, flat.owner))}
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
        contentContainerStyle={{ paddingBottom: space.xl }}
        renderItem={({ item }) => <Row flat={item} month={data.month} />}
      />
    </SafeAreaView>
  );
}

function Row({ flat, month }: { flat: MonthFlat; month: string }) {
  const { number, owner, state, paid, oldDues, toPay, advance, paidOn, receipt } = flat;
  const done = state === 'paid';
  const action = done ? receipt && words.receipt : canEdit() && words.record;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(flatPath(flat, month))} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.mint }]}>
      <FlatNumber number={number} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} color={owner ? colors.text : colors.muted}>
          {owner || words.noName}
        </Text>
        {done && paidOn && (
          <Text size="small" color={colors.muted}>
            {words.paidOn(shortDay(paidOn))}
          </Text>
        )}
        <View style={styles.pills}>
          {state === 'partPaid' && <Pill tone="partPaid" title={words.paidSoFar(rupees(paid))} />}
          {oldDues > 0 && <Pill tone="due" title={words.oldDuesShort(rupees(oldDues))} />}
          {advance > 0 && <Pill tone="paid" title={words.advanceShort(rupees(advance))} />}
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text size="strong">{rupees(done ? paid : toPay)}</Text>
        {action && (
          <View style={styles.action}>
            <Text size="small" maxFontSizeMultiplier={1.1} color={colors.green}>
              {action}
            </Text>
            <CaretRightIcon size={14} color={colors.green} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  top: { gap: space.m, paddingHorizontal: space.l, paddingBottom: space.m },
  tabs: { flexDirection: 'row', gap: space.s },
  tab: { flex: 1, minHeight: 68, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: space.s, borderRadius: radius.m, backgroundColor: colors.card, borderWidth: 1, borderColor: box.borderColor, boxShadow: box.boxShadow },
  tabOn: { borderColor: colors.deepGreen, backgroundColor: colors.deepGreen },
  list: { backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingVertical: space.s, borderBottomWidth: 1, borderColor: colors.border },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  empty: { padding: space.xl, textAlign: 'center' },
});
