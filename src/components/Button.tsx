import type { Icon } from '@/icons';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { Bouncy } from '@/components/Bouncy';
import { Text } from '@/components/Text';
import { colors, fonts, radius, space } from '@/theme';

type Props = {
  title: string;
  label?: string; // for screen readers, when the title alone is not clear
  onPress: () => void;
  kind?: 'main' | 'add' | 'outline' | 'small' | 'link' | 'danger' | 'remove'; // add is a small main button. remove asks again before it deletes
  icon?: Icon;
  disabled?: boolean;
  busy?: boolean;
};

const ink = { main: colors.white, add: colors.white, outline: colors.text, small: colors.green, link: colors.green, danger: colors.red, remove: colors.red };

export function Button({ title, label = title, onPress, kind = 'main', icon: Icon, disabled = false, busy = false }: Props) {
  const color = disabled ? colors.muted : ink[kind];
  return (
    <Bouncy
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      disabled={disabled || busy}
      onPress={() => onPress()}
      style={[styles.base, styles[kind], disabled && kind === 'main' && styles.off]}
    >
      {busy ? <ActivityIndicator color={color} /> : Icon && <Icon size={24} color={color} />}
      <Text size="strong" color={color} style={[{ flexShrink: 1 }, kind === 'main' && styles.mainTitle]}>
        {title}
      </Text>
    </Bouncy>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 56, paddingHorizontal: space.l, paddingVertical: space.s, borderRadius: radius.m, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s },
  main: { minHeight: 60, borderRadius: radius.l, backgroundColor: colors.green, boxShadow: '0 8px 18px rgba(4, 120, 87, 0.3)' },
  mainTitle: { fontFamily: fonts.bold, fontSize: 18 },
  add: { minHeight: 48, paddingHorizontal: 18, backgroundColor: colors.green },
  outline: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.text },
  small: { minHeight: 48, paddingHorizontal: 16, backgroundColor: colors.mint },
  danger: { borderWidth: 1.5, borderColor: colors.red, backgroundColor: colors.card },
  link: { minHeight: 48 },
  remove: { minHeight: 48 },
  off: { backgroundColor: colors.border, boxShadow: 'none' },
});
