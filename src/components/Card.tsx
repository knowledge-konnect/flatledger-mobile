import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { colors, radius, space } from '@/theme';

export function Card({ children, dark = false }: PropsWithChildren<{ dark?: boolean }>) {
  return (
    <View
      style={{
        gap: space.s,
        padding: 16,
        borderWidth: 1,
        borderRadius: radius.l,
        borderColor: dark ? colors.deepGreen : colors.border,
        backgroundColor: dark ? colors.deepGreen : colors.card,
      }}
    >
      {children}
    </View>
  );
}
