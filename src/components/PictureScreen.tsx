import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/components/BackButton';
import { LightStatus } from '@/components/LightStatus';
import { colors, gradients, space } from '@/theme';

type Props = PropsWithChildren<{ picture?: ReactNode; title?: ReactNode; footer: ReactNode; back?: boolean }>;

// The picture takes the free space, so it shrinks when the keyboard opens.
// A long form has no picture, only its title on the green.
export function PictureScreen({ picture, title, footer, back = true, children }: Props) {
  const short = useWindowDimensions().height < 660;
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <LightStatus />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fill}>
        <SafeAreaView edges={['top']} style={[styles.panel, !!picture && { flexGrow: 1 }]}>
          {back && <BackButton color={colors.white} />}
          {picture && (
            <View style={{ flexGrow: 1, flexBasis: short ? 80 : 150 }}>
              <View style={StyleSheet.absoluteFill}>{picture}</View>
            </View>
          )}
          {title && <View style={styles.title}>{title}</View>}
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
  page: { flex: 1, backgroundColor: colors.card },
  fill: { flexGrow: 1 },
  panel: { flexShrink: 0, paddingBottom: 24 + space.s, backgroundColor: colors.deepGreen, backgroundImage: gradients.evening },
  title: { gap: space.xs, paddingHorizontal: space.l, paddingBottom: space.s },
  content: { marginTop: -24, padding: space.l, paddingTop: 24, gap: space.l, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.card },
  footer: { backgroundColor: colors.card, paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: space.m },
});
