import { useEffect, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { WifiSlashIcon } from '@/icons';
import { isStill } from '@/motion';
import { colors, gradients, radius, space } from '@/theme';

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
  const { width } = useWindowDimensions();
  const [shine] = useState(() => new Animated.Value(-1));
  useEffect(() => {
    if (isStill()) return;
    const loop = Animated.loop(Animated.timing(shine, { toValue: 1, duration: 1300, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [shine]);
  return (
    <SafeAreaView edges={['top']} accessible accessibilityLabel={text.loading} style={{ flex: 1, overflow: 'hidden', backgroundColor: colors.page }}>
      <Animated.View style={{ gap: space.m, padding: space.l, opacity: shown }}>
        <View style={[styles.shape, { width: '45%', height: 26 }]} />
        <View style={[styles.shape, { height: 150, borderRadius: radius.l, marginBottom: space.s }]} />
        {[0, 1, 2, 3].map((row) => (
          <View key={row} style={[styles.shape, { height: 56, borderRadius: radius.m }]} />
        ))}
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundImage: gradients.shine, transform: [{ translateX: Animated.multiply(shine, width) }] }]} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  failed: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.l, backgroundColor: colors.page },
  shape: { borderRadius: radius.s, backgroundColor: colors.shape },
});
