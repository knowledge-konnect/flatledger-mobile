import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/Text';
import { colors, fonts, radius } from '@/theme';

type Props = { label: string; value: number | null; onChange: (value: number | null) => void; small?: boolean; autoFocus?: boolean };

// Rupee box: whole rupees only, so 1,250.50 becomes 1,250 when it is changed. Accepts digits only and shows 1,63,000. Empty gives null, not zero.
export function AmountInput({ label, value, onChange, small = false, autoFocus }: Props) {
  const [focused, setFocused] = useState(false);
  const type = (typed: string) => {
    const digits = typed.split('.')[0].replace(/\D/g, '').slice(0, 8);
    onChange(digits ? Number(digits) : null);
  };
  return (
    <View style={[styles.box, small ? styles.smallBox : styles.bigBox, focused && { borderColor: colors.green }]}>
      <Text size={small ? 'strong' : 'title'} color={colors.muted}>
        ₹
      </Text>
      <TextInput
        accessibilityLabel={label}
        maxFontSizeMultiplier={1.15}
        value={value === null ? '' : value.toLocaleString('en-IN')}
        onChangeText={type}
        placeholder="0"
        placeholderTextColor={colors.fieldBorder}
        keyboardType="number-pad"
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, small ? styles.smallInput : styles.bigInput]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.fieldBorder, borderRadius: radius.m, backgroundColor: colors.card },
  bigBox: { minHeight: 64, paddingHorizontal: 16, gap: 8 },
  smallBox: { width: 128, minHeight: 48, paddingLeft: 12, gap: 4 },
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', fontFamily: fonts.bold, color: colors.text },
  bigInput: { fontSize: 30 },
  smallInput: { fontSize: 16 },
});
