import { useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Flat } from '@/api/flats';
import { matches, SearchBox } from '@/components/SearchBox';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { CaretRightIcon } from '@/icons';
import { colors, radius, space } from '@/theme';

type Props = { label: string; none: string; flats: Flat[]; value?: string; onChange: (id?: string) => void };

// Choose a flat from the list, or none
export function FlatPicker({ label, none, flats, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { height } = useWindowDimensions();
  const nameOf = (flat: Flat) => [text.flat(flat.number), flat.owner].filter(Boolean).join(', ');
  const chosen = flats.find((flat) => flat.id === value);
  const shown = chosen ? nameOf(chosen) : none;
  const choose = (id?: string) => {
    onChange(id);
    setOpen(false);
    setSearch('');
  };

  return (
    <View style={{ gap: space.s }}>
      <Text size="strong">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown}`}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={styles.box}
      >
        <Text size={chosen ? 'strong' : 'body'} color={chosen ? colors.text : colors.muted} style={{ flex: 1 }}>
          {shown}
        </Text>
        <CaretRightIcon size={20} color={colors.green} />
      </Pressable>
      <Sheet title={label} open={open} close={() => setOpen(false)}>
        {flats.length > 12 && <SearchBox value={search} onChange={setSearch} />}
        <FlatList
          data={flats.filter((flat) => matches(search, flat.number, flat.owner))}
          keyExtractor={(flat) => flat.id}
          keyboardShouldPersistTaps="handled"
          style={{ height: height * 0.45, marginTop: space.s }}
          ListHeaderComponent={
            search ? undefined : (
              <Pressable accessibilityRole="button" onPress={() => choose()} style={styles.row}>
                <Text color={colors.muted}>{none}</Text>
              </Pressable>
            )
          }
          ListEmptyComponent={<Text style={{ padding: space.l, textAlign: 'center' }}>{text.nothingFound}</Text>}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: item.id === value }} onPress={() => choose(item.id)} style={styles.row}>
              <Text size={item.id === value ? 'strong' : 'body'} color={item.id === value ? colors.green : colors.text}>
                {nameOf(item)}
              </Text>
            </Pressable>
          )}
        />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.fieldBorder, borderRadius: radius.m, backgroundColor: colors.card },
  row: { minHeight: 52, justifyContent: 'center', borderTopWidth: 1, borderColor: colors.border },
});
