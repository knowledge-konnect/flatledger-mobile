import { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { isStill } from '@/motion';
import { colors } from '@/theme';

const box = (x: number, y: number) => `M${x + 26} ${y}h60q26 0 26 26v41q0 26-26 26h-60q-26 0-26-26v-41q0-26 26-26z`;

// The windows of splash-icon.png, which is 700 wide, in the order they light up. The coin covers a corner of the third.
const windows = [box(86, 437), box(86, 298), 'M283 298h60q26 0 26 26v13a207 207 0 0 0-54 54h-32q-26 0-26-26v-41q0-26 26-26z', box(86, 158), box(257, 158)];
const end = windows.length + 2;

// The logo, and its windows turn gold one after another while the app opens
export function LogoLights({ size }: { size: number }) {
  const [time] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (isStill()) return time.setValue(windows.length);
    const loop = Animated.loop(Animated.timing(time, { toValue: end, duration: 2800, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [time]);
  return (
    <View style={{ width: size, height: size }}>
      <Image source={require('../../assets/splash-icon.png')} fadeDuration={0} style={{ width: size, height: size }} />
      {windows.map((path, i) => (
        <Animated.View key={path} style={[StyleSheet.absoluteFill, { opacity: time.interpolate({ inputRange: [i, i + 0.7, end - 0.6, end], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }) }]}>
          <Svg width={size} height={size} viewBox="0 0 700 700">
            <Path d={path} fill={colors.gold} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}
