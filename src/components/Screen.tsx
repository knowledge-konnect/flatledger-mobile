import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, space } from '@/theme';

export type Pull = { refreshing: boolean; onRefresh: () => void };

export const pullDown = (pull: Pull) => <RefreshControl {...pull} colors={[colors.green]} tintColor={colors.green} />;

// footer stays at the bottom, above the keyboard. pull comes from useLoad.
export function Screen({ children, header, footer, pull, inTabs = false }: PropsWithChildren<{ header?: ReactNode; footer?: ReactNode; pull?: Pull; inTabs?: boolean }>) {
  return (
    <SafeAreaView edges={inTabs ? ['top'] : ['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.page }}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {header}
        <ScrollView refreshControl={pull && pullDown(pull)} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.l, paddingTop: header ? space.s : space.l, gap: inTabs ? space.m : space.l }}>
          {children}
        </ScrollView>
        {footer && <View style={{ paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.m }}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
