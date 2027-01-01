import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onWaiting } from '@/api/client';
import { BusyWindows } from '@/components/BusyWindows';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';

// True while the server is slow to answer
export function useWaiting() {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => onWaiting(setWaiting), []);
  return waiting;
}

// Shown above any screen, but not above the opening one, which says it itself
export function Waiting() {
  const waiting = useWaiting();
  const { top } = useSafeAreaInsets();
  const opening = usePathname() === '/';
  if (!waiting || opening) return null;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.strip, { paddingTop: top + space.s }]}>
      <BusyWindows />
      <Text size="small" color={colors.white}>
        {text.connecting}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.m, paddingHorizontal: space.l, paddingBottom: space.s, backgroundColor: colors.deepGreen },
});
