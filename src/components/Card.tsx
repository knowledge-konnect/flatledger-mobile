import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { box, colors, space } from '@/theme';

export function Card({ children, dark = false }: PropsWithChildren<{ dark?: boolean }>) {
  return <View style={[box, { gap: space.s, padding: space.l }, dark && { borderColor: colors.deepGreen, backgroundColor: colors.deepGreen }]}>{children}</View>;
}
