import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { type Flat, getFlats } from '@/api/flats';
import { Button } from '@/components/Button';
import { FilterPills } from '@/components/FilterPills';
import { FlatNumber } from '@/components/FlatNumber';
import { IconButton } from '@/components/IconButton';
import { Loading } from '@/components/Loading';
import { matches, SearchBox } from '@/components/SearchBox';
import { pullDown } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { PhoneIcon, PlusIcon } from '@/icons';
import { colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.flats;

type Filter = keyof typeof words.filters;
const fits: Record<Filter, (flat: Flat) => boolean> = {
  all: () => true,
  noPhone: (flat) => !flat.phone && !flat.tenantPhone,
  rented: (flat) => flat.lives === 'tenant',
  empty: (flat) => flat.lives === 'empty',
};

// 203 and 2A are on floor 2, G1 is on the ground floor. Anything else has no floor.
function floorName(number: string) {
  if (/^G\w+$/.test(number)) return words.groundFloor;
  const floor = number.match(/^(\d+)\d\d$/)?.[1] ?? number.match(/^(\d+)[A-Z]$/)?.[1];
  return floor ? words.floor(floor) : words.others;
}

function byFloor(flats: Flat[]) {
  const titles = [...new Set(flats.map((flat) => floorName(flat.number)))];
  return titles.map((title) => ({ title, data: flats.filter((flat) => floorName(flat.number) === title) }));
}

export default function Flats() {
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<Filter>('all');
  const { data: flats, failed, load, pull } = useLoad(getFlats);
  if (!flats || failed) return <Loading shape="list" failed={failed} retry={load} />;
  const filters = (['all', 'noPhone', 'rented', 'empty'] as const).map((value) => ({ value, count: flats.filter(fits[value]).length })).filter(({ count }) => count);
  const filter = filters.some(({ value }) => value === chosen) ? chosen : 'all';
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.page}>
      <TopBar title={words.title(flats.length)}>
        {canEdit() && <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/flat/edit')} />}
      </TopBar>
      <View style={styles.search}>
        <SearchBox value={search} onChange={setSearch} />
        {filters.length > 1 && <FilterPills options={filters.map(({ value, count }) => ({ value, title: `${words.filters[value]} ${count}` }))} value={filter} onChange={setChosen} />}
      </View>
      <SectionList
        initialNumToRender={24}
        contentContainerStyle={{ paddingBottom: space.xl }}
        refreshControl={pullDown(pull)}
        sections={byFloor(flats.filter((flat) => fits[filter](flat) && matches(search, flat.number, flat.owner, flat.tenant)))}
        keyExtractor={(flat) => flat.id}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={<Text style={styles.empty}>{search ? text.nothingFound : words.empty}</Text>}
        renderSectionHeader={({ section }) => (
          <Text size="small" color={colors.muted} style={styles.floor}>
            {section.title}
          </Text>
        )}
        renderItem={({ item: flat }) => (
          <View style={styles.row}>
            <Pressable accessibilityRole="button" onPress={() => router.push(`/flat/${flat.id}`)} style={({ pressed }) => [styles.flat, pressed && { opacity: 0.6 }]}>
              <FlatNumber number={flat.number} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} size={flat.owner ? 'strong' : 'body'} color={flat.owner ? colors.text : colors.green}>
                  {flat.owner || words.addName}
                </Text>
                {flat.tenant !== '' && (
                  <Text size="small" color={colors.muted} numberOfLines={1}>
                    {words.rentedTo(flat.tenant)}
                  </Text>
                )}
              </View>
            </Pressable>
            {flat.phone !== '' && <IconButton icon={PhoneIcon} label={words.call(flat.number)} color={colors.green} onPress={() => Linking.openURL(`tel:${flat.phone}`)} />}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  search: { gap: space.m, paddingHorizontal: space.l, paddingBottom: space.s },
  floor: { paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.s },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingLeft: space.l, paddingRight: space.s, backgroundColor: colors.card, borderBottomWidth: 1, borderColor: colors.border },
  flat: { flex: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space.m },
  empty: { padding: space.xl, textAlign: 'center' },
});
