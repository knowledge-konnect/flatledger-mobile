import { useEffect, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { LightStatus } from '@/components/LightStatus';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { WifiSlashIcon } from '@/icons';
import { isStill } from '@/motion';
import { colors, gradients, radius, space } from '@/theme';

type Shape = 'home' | 'list' | 'details' | 'form';

// Grey shapes like the page that is coming, or a way to try again
export function Loading({ failed, retry, shape = 'form' }: { failed: boolean; retry: () => void; shape?: Shape }) {
  if (!failed) return <Shapes shape={shape} />;
  return (
    <View style={styles.failed}>
      <IconBadge icon={WifiSlashIcon} />
      <Text style={{ textAlign: 'center' }}>{text.loadFailed}</Text>
      <Button title={text.tryAgain} onPress={retry} />
    </View>
  );
}

const block = (key: number, style: ViewStyle) => <View key={key} style={[styles.shape, style]} />;
const rows = [56, 40, 52, 46, 38]; // how long the names are, in percent

function Shapes({ shape }: { shape: Shape }) {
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
  const green = shape === 'home' || shape === 'details'; // these pages have a green top
  return (
    <SafeAreaView edges={['top']} accessible accessibilityLabel={text.loading} style={{ flex: 1, overflow: 'hidden', backgroundColor: green ? colors.deepGreen : colors.page }}>
      {green && <LightStatus />}
      <Animated.View style={{ flex: 1, gap: space.m, padding: space.l, backgroundColor: colors.page, opacity: shown }}>
        {green ? (
          <>
            {block(0, { height: shape === 'home' ? 340 : 180, margin: -space.l, marginBottom: -space.xl, borderRadius: 0, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, backgroundColor: colors.deepGreen })}
            {block(1, { height: 96, borderRadius: radius.l })}
            {block(2, { height: 130, borderRadius: radius.l })}
            {block(3, { height: 130, borderRadius: radius.l })}
          </>
        ) : (
          <>
            {block(0, { width: '45%', height: 26 })}
            {shape === 'list' ? (
              <>
                {block(1, { height: 64, borderRadius: radius.m })}
                <View style={styles.row}>{[72, 100, 110].map((width) => block(width, { width, height: 44, borderRadius: radius.l }))}</View>
                {rows.map((name) => (
                  <View key={name} style={styles.row}>
                    {block(0, { width: 52, height: 40 })}
                    <View style={{ flex: 1 }}>{block(0, { width: `${name}%`, height: 18 })}</View>
                    {block(1, { width: 62, height: 18 })}
                  </View>
                ))}
              </>
            ) : (
              [150, 56, 56, 56].map((height, i) => block(i + 1, { height, borderRadius: radius.m }))
            )}
          </>
        )}
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundImage: gradients.shine, transform: [{ translateX: Animated.multiply(shine, width) }] }]} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  failed: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.l, backgroundColor: colors.page },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.m },
  shape: { borderRadius: radius.s, backgroundColor: colors.shape },
});
