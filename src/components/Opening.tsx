import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { BusyWindows } from '@/components/BusyWindows';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, gradients, space } from '@/theme';

const size = 140; // the same as imageWidth in app.json, so the picture does not jump

// Takes over from the splash screen while the login is checked: the name appears under the same picture
export function Opening() {
  const [shown] = useState(() => new Animated.Value(0));
  useEffect(() => Animated.timing(shown, { toValue: 1, duration: 400, useNativeDriver: true }).start(), [shown]);
  return (
    <View accessible accessibilityLabel="FlatLedger" style={styles.page}>
      <StatusBar style="light" />
      <Image source={require('../../assets/splash-icon.png')} fadeDuration={0} style={styles.picture} />
      <Animated.View style={[styles.below, { opacity: shown }]}>
        <Text size="title" color={colors.white}>
          FlatLedger
        </Text>
        <Text color={colors.mint} style={{ textAlign: 'center' }}>
          {text.opening}
        </Text>
        <View style={styles.busy}>
          <BusyWindows />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.deepGreen, backgroundImage: gradients.evening },
  picture: { width: size, height: size },
  below: { position: 'absolute', top: '50%', left: space.l, right: space.l, marginTop: size / 2 + space.l, alignItems: 'center', gap: space.xs },
  busy: { marginTop: space.xl },
});
