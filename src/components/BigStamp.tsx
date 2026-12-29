import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, Path, Text as SvgText, TextPath } from 'react-native-svg';
import { shortDay } from '@/format';
import { colors, fonts } from '@/theme';

type Props = { word: string; society: string; date: string; land: boolean };

// The society's round seal. With land it drops onto the receipt with a small vibration.
export function BigStamp({ word, society, date, land }: Props) {
  const [drop] = useState(() => new Animated.Value(land ? 0 : 1));

  useEffect(() => {
    if (!land) return;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (still) return drop.setValue(1);
      Animated.timing(drop, { toValue: 1, duration: 320, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      });
    });
  }, [land, drop]);

  const name = society.length > 26 ? `${society.slice(0, 25)}…` : society;
  return (
    <Animated.View accessible accessibilityLabel={word} style={{ opacity: drop, transform: [{ rotate: '-10deg' }, { scale: drop.interpolate({ inputRange: [0, 1], outputRange: [1.9, 1] }) }] }}>
      <Svg width={150} height={150} viewBox="0 0 150 150">
        <Defs>
          <Path id="arc" d="M 20 75 A 55 55 0 0 1 130 75" />
        </Defs>
        <Circle cx={75} cy={75} r={72} fill={colors.mint} stroke={colors.green} strokeWidth={4} />
        <Circle cx={75} cy={75} r={48} fill="none" stroke={colors.green} strokeWidth={1.5} />
        <SvgText fill={colors.green} fontFamily={fonts.bold} fontSize={name.length > 18 ? 10 : 13} textAnchor="middle">
          <TextPath href="#arc" startOffset="50%">
            {name}
          </TextPath>
        </SvgText>
        <SvgText x={75} y={82} fill={colors.green} fontFamily={fonts.bold} fontSize={word.length > 4 ? 14 : 30} textAnchor="middle">
          {word}
        </SvgText>
        <SvgText x={75} y={100} fill={colors.green} fontFamily={fonts.semibold} fontSize={13} textAnchor="middle">
          {shortDay(date)}
        </SvgText>
        <Path d="M75 128 l2.500 5 5.500 0.800 -4 3.900 1 5.500 -5 -2.600 -5 2.600 1 -5.500 -4 -3.900 5.500 -0.800z" fill={colors.green} />
      </Svg>
    </Animated.View>
  );
}
