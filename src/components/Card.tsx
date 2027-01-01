import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { box, space } from '@/theme';

export function Card({ children }: PropsWithChildren) {
  return <View style={[box, { gap: space.s, padding: space.l }]}>{children}</View>;
}
