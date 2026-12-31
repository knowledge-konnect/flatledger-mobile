import { router, useLocalSearchParams } from 'expo-router';
import { MagnifyingGlassIcon, XIcon } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { getMaintenance, type MonthFlat } from '@/api/maintenance';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { PaidStamp } from '@/components/PaidStamp';
import { ProgressBar } from '@/components/ProgressBar';
import { matches, SearchBox } from '@/components/SearchBox';
import { StatusTag } from '@/components/StatusTag';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { rupees } from '@/format';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.payments;

const filters = {
  all: () => true,
  toPay: (flat: MonthFlat) => flat.state !== 'paid',
  partPaid: (flat: MonthFlat) => flat.state === 'partPaid',
  paid: (flat: MonthFlat) => flat.state === 'paid',
};
type Filter = keyof typeof filters;

export default function Payments() {
  const { show = 'all' } = useLocalSearchParams<{ show?: Filter }>();
  const [month, setMonth] = useState<string>(); // this month when empty
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const { data, failed, load } = useLoad(useCallback(() => getMaintenance(month), [month]));
  if (!data || failed) return <Loading failed={failed} retry={load} />;
  const flats = data.flats.filter((flat) => filters[show](flat) && matches(search, flat.number, flat.owner));

  const toggleSearch = () => {
    setSearching(!searching);
    setSearch('');
  };

  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <TopBar tab title={words.title}>
        <MonthSwitcher at={data} onChange={setMonth} />
      </TopBar>
      <View style={styles.summary}>
        <View style={styles.total}>
          <Text style={{ flex: 1 }}>
            <Text size="amount">{rupees(data.received)}</Text>
            {words.received(rupees(data.billed))}
          </Text>
          {data.flats.length > 12 && <IconButton icon={searching ? XIcon : MagnifyingGlassIcon} label={searching ? text.closeSearch : text.openSearch} color={colors.green} onPress={toggleSearch} />}
        </View>
        <ProgressBar part={data.received} total={data.billed} />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {(Object.keys(filters) as Filter[]).map((name) => {
            const on = name === show;
            return (
              <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => router.setParams({ show: name })} style={[styles.filter, on && styles.filterOn]}>
                <Text size="strong" color={on ? colors.white : colors.text}>
                  {`${words.filters[name]} ${data.flats.filter(filters[name]).length}`}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      {searching && (
        <View style={styles.search}>
          <SearchBox autoFocus value={search} onChange={setSearch} />
        </View>
      )}
      <FlatList
        data={flats}
        keyExtractor={(flat) => flat.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>{search ? text.nothingFound : words.empty[show]}</Text>}
        style={styles.list}
        renderItem={({ item: flat, index }) => <Row flat={flat} index={index} />}
      />
    </SafeAreaView>
  );
}

function Row({ flat, index }: { flat: MonthFlat; index: number }) {
  const { id, number, owner, state, paid, oldDues, toPay, advance, paidOn, receipt } = flat;
  const note = [state === 'partPaid' && words.paidSoFar(rupees(paid)), oldDues > 0 && words.oldDues(rupees(oldDues)), advance > 0 && words.advance(rupees(advance))].filter(Boolean).join(', ');
  const open = () => router.push(state === 'paid' && receipt ? `/receipt/${receipt}` : canEdit() && state !== 'paid' ? `/pay/${id}` : `/flat/${id}`);
  return (
    <Pressable accessibilityRole="button" onPress={open} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.mint }]}>
      <View style={{ flex: 1 }}>
        <Text size="strong">{[number, owner].filter(Boolean).join('  ')}</Text>
        {note !== '' && (
          <Text size="small" color={colors.muted}>
            {note}
          </Text>
        )}
      </View>
      {state === 'paid' && paidOn ? <PaidStamp date={paidOn} tilt={index} /> : <StatusTag state={state} label={rupees(toPay)} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  total: { flexDirection: 'row', alignItems: 'center', marginRight: -space.m },
  summary: { gap: space.s, paddingHorizontal: space.l, paddingBottom: space.m },
  filters: { gap: 6, paddingHorizontal: space.l, paddingBottom: space.m },
  filter: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 24, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  filterOn: { backgroundColor: colors.deepGreen, borderColor: colors.deepGreen },
  search: { paddingHorizontal: space.l, paddingBottom: space.m },
  list: { backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingVertical: 6, borderBottomWidth: 1, borderColor: colors.border },
  empty: { padding: space.xl, textAlign: 'center' },
});
