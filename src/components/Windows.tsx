import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { isStill } from '@/motion';
import { colors, space } from '@/theme';

// The society's building at night: one window for each flat, lit when the flat has paid.
// When everyone has paid, all windows turn gold.
export function Windows({ paid }: { paid: boolean[] }) {
  const size = paid.length > 24 ? styles.small : styles.big;
  const light = paid.every(Boolean) ? colors.gold : colors.progress;
  return (
    <View style={styles.building}>
      {paid.map((on, i) => (
        <View key={i} style={[size, { backgroundColor: colors.track }]}>
          {on && <Light color={light} round={size.borderRadius} />}
        </View>
      ))}
    </View>
  );
}

let opened = false; // the first time the app shows the building, nothing moves

function Light({ color, round }: { color: string; round: number }) {
  const [glow] = useState(() => new Animated.Value(opened && !isStill() ? 0 : 1));
  useEffect(() => {
    Animated.timing(glow, { toValue: 1, duration: 450, delay: 250, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
    const timer = setTimeout(() => (opened = true), 1000);
    return () => clearTimeout(timer);
  }, [glow]);
  return <Animated.View style={{ flex: 1, borderRadius: round, backgroundColor: color, opacity: glow, transform: [{ scale: glow }] }} />;
}

const styles = StyleSheet.create({
  building: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  big: { width: 26, height: 30, borderRadius: 5 },
  small: { width: 18, height: 21, borderRadius: 4 },
});
