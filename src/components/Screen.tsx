import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LightStatus } from '@/components/LightStatus';
import { colors, gradients, space } from '@/theme';

export type Pull = { refreshing: boolean; onRefresh: () => void };

export const pullDown = (pull: Pull) => <RefreshControl {...pull} colors={[colors.green]} tintColor={colors.green} />;

// footer stays at the bottom, above the keyboard. pull comes from useLoad.
// top is a green start of the page, and the first thing after it lies half over it.
export function Screen({ children, header, top, footer, pull, inTabs = false }: PropsWithChildren<{ header?: ReactNode; top?: ReactNode; footer?: ReactNode; pull?: Pull; inTabs?: boolean }>) {
  return (
    <SafeAreaView edges={inTabs ? ['top'] : ['top', 'bottom']} style={{ flex: 1, backgroundColor: top ? colors.deepGreen : colors.page }}>
      {top && <LightStatus />}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.page }}>
        {header && <View style={top ? { backgroundColor: colors.deepGreen } : undefined}>{header}</View>}
        <ScrollView refreshControl={pull && pullDown(pull)} keyboardShouldPersistTaps="handled">
          {top && <View style={[styles.top, header !== undefined && { paddingTop: space.s, marginTop: -1 }]}>{top}</View>}
          <View style={{ padding: space.l, paddingTop: header && !top ? space.s : space.l, marginTop: top ? -64 : 0, gap: inTabs ? space.m : space.l }}>{children}</View>
        </ScrollView>
        {footer && <View style={{ paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.m }}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { gap: space.l, padding: space.l, paddingBottom: 64, backgroundColor: colors.deepGreen, backgroundImage: gradients.top, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
});
