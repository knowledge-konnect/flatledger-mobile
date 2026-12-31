import { MagnifyingGlassIcon } from 'phosphor-react-native';
import { TextInput, View } from 'react-native';
import { maxGrow } from '@/components/Text';
import { text } from '@/en';
import { colors, fonts, radius, space } from '@/theme';

export const matches = (search: string, ...values: string[]) => values.some((value) => value.toLowerCase().includes(search.trim().toLowerCase()));

export function SearchBox({ value, onChange, autoFocus = false }: { value: string; onChange: (value: string) => void; autoFocus?: boolean }) {
  return (
    <View style={{ minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m, borderWidth: 1, borderColor: colors.fieldBorder, borderRadius: radius.m, backgroundColor: colors.card }}>
      <MagnifyingGlassIcon size={22} color={colors.muted} />
      <TextInput
        accessibilityLabel={text.search}
        maxFontSizeMultiplier={maxGrow}
        placeholder={text.search}
        placeholderTextColor={colors.fieldBorder}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        autoFocus={autoFocus}
        style={{ flex: 1, minWidth: 0, alignSelf: 'stretch', fontFamily: fonts.regular, fontSize: 16, color: colors.text }}
      />
    </View>
  );
}
