import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { isStill } from '@/motion';
import { colors, space } from '@/theme';

const windows = [0, 1, 2, 3, 4];

// Something is loading: the windows of a building light up one after another
export function BusyWindows() {
  const [time] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (isStill()) return time.setValue(windows.length);
    const loop = Animated.loop(Animated.timing(time, { toValue: windows.length + 1, duration: 1800, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [time]);
  return (
    <View style={{ flexDirection: 'row', gap: space.s }}>
      {windows.map((i) => (
        <View key={i} style={{ width: 16, height: 19, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.track }}>
          <Animated.View style={{ flex: 1, backgroundColor: colors.gold, opacity: time.interpolate({ inputRange: [i, i + 0.6, windows.length + 0.4, windows.length + 1], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }) }} />
        </View>
      ))}
    </View>
  );
}
