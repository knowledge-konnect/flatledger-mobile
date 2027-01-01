import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onWaiting } from '@/api/client';
import { BusyWindows } from '@/components/BusyWindows';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';

// Shown above any screen while the server is slow to answer
export function Waiting() {
  const [waiting, setWaiting] = useState(false);
  const { top } = useSafeAreaInsets();
  useEffect(() => onWaiting(setWaiting), []);
  if (!waiting) return null;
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
