import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { BackButton } from '@/components/BackButton';
import { Text } from '@/components/Text';
import { space } from '@/theme';

// The same top on every screen: back, title, and one action on the right
export function TopBar({ title, tab = false, color, children }: PropsWithChildren<{ title: string; tab?: boolean; color?: string }>) {
  return (
    <View style={[styles.bar, tab && { paddingLeft: space.l }]}>
      {!tab && <BackButton color={color} />}
      <Text size="heading" color={color} accessibilityRole="header" numberOfLines={2} style={{ flex: 1 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingRight: space.l, paddingVertical: space.s },
});
