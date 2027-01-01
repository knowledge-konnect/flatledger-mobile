import { useState } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { isStill } from '@/motion';

const Box = Animated.createAnimatedComponent(Pressable);

// A button that gives way a little when it is touched
export function Bouncy({ style, ...props }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (toValue: number) => () => void (isStill() || Animated.spring(scale, { toValue, speed: 40, bounciness: 12, useNativeDriver: true }).start());
  return <Box {...props} onPressIn={to(0.95)} onPressOut={to(1)} style={[style, { transform: [{ scale }] }]} />;
}
