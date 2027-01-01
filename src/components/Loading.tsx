import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { WifiSlashIcon } from '@/icons';
import { colors, radius, space } from '@/theme';

// Grey shapes of a page while it loads, or a way to try again
export function Loading({ failed, retry }: { failed: boolean; retry: () => void }) {
  if (!failed) return <Shapes />;
  return (
    <View style={styles.failed}>
      <IconBadge icon={WifiSlashIcon} />
      <Text style={{ textAlign: 'center' }}>{text.loadFailed}</Text>
      <Button title={text.tryAgain} onPress={retry} />
    </View>
  );
}

function Shapes() {
  const [shown] = useState(() => new Animated.Value(0));
  // Not at once, because a quick answer needs no shapes
  useEffect(() => Animated.timing(shown, { toValue: 1, duration: 300, delay: 200, useNativeDriver: true }).start(), [shown]);
  return (
    <SafeAreaView edges={['top']} accessible accessibilityLabel={text.loading} style={{ flex: 1, backgroundColor: colors.page }}>
      <Animated.View style={{ gap: space.m, padding: space.l, opacity: shown }}>
        <View style={[styles.shape, { width: '45%', height: 26 }]} />
        <View style={[styles.shape, { height: 150, borderRadius: radius.l, marginBottom: space.s }]} />
        {[0, 1, 2, 3].map((row) => (
          <View key={row} style={[styles.shape, { height: 56, borderRadius: radius.m }]} />
        ))}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  failed: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.l, backgroundColor: colors.page },
  shape: { borderRadius: radius.s, backgroundColor: colors.shape },
});
