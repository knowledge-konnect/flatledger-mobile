import { ArrowLeftIcon } from 'phosphor-react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { type Draft, type StepName, steps } from '@/setup/draft';
import { colors, space } from '@/theme';

export type StepProps = {
  draft: Draft;
  change: (changes: Partial<Draft>) => void;
  next: (changes?: Partial<Draft>) => void;
  back?: () => void;
};

type Props = PropsWithChildren<{ step: StepName; back?: () => void; title: string; body: string; footer: ReactNode }>;

export function StepScreen({ step, back, title, body, footer, children }: Props) {
  const at = steps.indexOf(step) + 1;
  return (
    <Screen
      header={
        <View style={styles.header}>
          {back ? <IconButton icon={ArrowLeftIcon} label={text.back} onPress={back} /> : <View style={styles.gap} />}
          <View style={styles.bars}>
            {Array.from({ length: steps.length }, (_, i) => (
              <View key={i} style={[styles.bar, i < at && styles.done]} />
            ))}
          </View>
          <Text size="small" color={colors.muted}>
            {text.setup.step(at, steps.length)}
          </Text>
        </View>
      }
      footer={footer}
    >
      <View style={{ gap: space.s }}>
        <Text size="title" accessibilityRole="header">
          {title}
        </Text>
        <Text color={colors.muted}>{body}</Text>
      </View>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingRight: space.l },
  gap: { width: space.m },
  bars: { flex: 1, flexDirection: 'row', gap: space.xs },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.border },
  done: { backgroundColor: colors.green },
});
