import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { LogoLights } from '@/components/LogoLights';
import { Text } from '@/components/Text';
import { useWaiting } from '@/components/Waiting';
import { text } from '@/en';
import { colors, gradients, space } from '@/theme';

const size = 140; // the same as imageWidth in app.json, so the picture does not jump

// Takes over from the splash screen while the login is checked: the name appears under the same picture
export function Opening() {
  const waiting = useWaiting();
  const [shown] = useState(() => new Animated.Value(0));
  useEffect(() => Animated.timing(shown, { toValue: 1, duration: 400, useNativeDriver: true }).start(), [shown]);
  return (
    <View accessible accessibilityLabel="FlatLedger" style={styles.page}>
      <StatusBar style="light" />
      <LogoLights size={size} />
      <Animated.View style={[styles.below, { opacity: shown }]}>
        <Text size="title" color={colors.white}>
          FlatLedger
        </Text>
        <Text color={colors.mint} style={{ textAlign: 'center' }}>
          {text.opening}
        </Text>
      </Animated.View>
      {waiting && (
        <Text size="small" color={colors.mint} accessibilityLiveRegion="polite" style={styles.slow}>
          {text.connecting}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.deepGreen, backgroundImage: gradients.opening },
  below: { position: 'absolute', top: '50%', left: space.l, right: space.l, marginTop: size / 2 + space.l, alignItems: 'center', gap: space.xs },
  slow: { position: 'absolute', bottom: 56, left: space.l, right: space.l, textAlign: 'center' },
});
