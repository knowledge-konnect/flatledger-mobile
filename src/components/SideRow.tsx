import type { ComponentProps } from 'react';
import { ScrollView } from 'react-native';
import { space } from '@/theme';

// Small buttons in one line, up to the edges of the screen. The line moves sideways when it does not fit.
export function SideRow(props: ComponentProps<typeof ScrollView>) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, marginHorizontal: -space.l }} contentContainerStyle={{ gap: space.s, paddingHorizontal: space.l }} {...props} />;
}
