import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { colors, space } from '@/theme';

type Props = PropsWithChildren<{ picture: ReactNode; footer: ReactNode; back?: boolean }>;

// The picture takes the free space, so it shrinks when the keyboard opens
export function PictureScreen({ picture, footer, back = true, children }: Props) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fill}>
        <SafeAreaView edges={['top']} style={styles.panel}>
          {back && <BackButton />}
          <View style={styles.picture}>
            <View style={StyleSheet.absoluteFill}>{picture}</View>
          </View>
        </SafeAreaView>
        <View style={styles.content}>{children}</View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        {footer}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  fill: { flexGrow: 1 },
  panel: { flexGrow: 1, flexShrink: 0, paddingBottom: space.l, backgroundColor: colors.mint, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  picture: { flexGrow: 1, flexBasis: 150 },
  content: { padding: space.l, gap: space.l },
  footer: { paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.m },
});
