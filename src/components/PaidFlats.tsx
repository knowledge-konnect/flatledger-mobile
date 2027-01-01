import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import type { HomeFlat } from '@/api/home';
import { Bouncy } from '@/components/Bouncy';
import { ProgressBar } from '@/components/ProgressBar';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { flatPath } from '@/flatPath';
import { isStill } from '@/motion';
import { colors, space } from '@/theme';

const words = text.home.states;
const few = 24; // a society with more flats shows only the ones that have not paid
const most = 12; // and not more than these

// Who has paid: a box with the number of each flat, gold when it has paid. Touch one to add its payment or see its receipt.
export function PaidFlats({ flats, month }: { flats: HomeFlat[]; month: string }) {
  const unpaid = flats.filter((flat) => flat.state !== 'paid');
  const all = flats.length <= few;
  const shown = all ? flats : unpaid.slice(0, unpaid.length > most ? most - 1 : most);
  const states = (['paid', 'partPaid', 'due'] as const).filter((state) => flats.some((flat) => flat.state === state));
  return (
    <View style={{ gap: space.m }}>
      {!all && <ProgressBar part={flats.length - unpaid.length} total={flats.length} track={colors.track} color={colors.gold} />}
      {unpaid.length > 0 && (
        <View style={styles.row}>
          {all ? (
            states.map((state) => (
              <View key={state} style={styles.key}>
                <View style={[styles.sample, state === 'paid' ? styles.paid : styles.unpaid]}>{state === 'partPaid' && <View style={styles.part} />}</View>
                <Text size="small" color={colors.mint}>
                  {words[state]}
                </Text>
              </View>
            ))
          ) : (
            <Text color={colors.mint}>{words.due}</Text>
          )}
        </View>
      )}
      {shown.length > 0 && (
        <View style={styles.flats}>
          {shown.map((flat) => (
            <Bouncy key={flat.id} accessibilityRole="button" accessibilityLabel={`${text.flat(flat.number)}, ${words[flat.state]}`} hitSlop={3} onPress={() => router.push(flatPath(flat, month))} style={[styles.flat, { borderColor: flat.state === 'paid' ? colors.gold : colors.white }]}>
              {flat.state === 'paid' && <Light />}
              {flat.state === 'partPaid' && <View style={styles.part} />}
              <Text size="strong" maxFontSizeMultiplier={1.1} numberOfLines={1} color={flat.state === 'paid' ? colors.goldInk : colors.white}>
                {flat.number}
              </Text>
            </Bouncy>
          ))}
          {shown.length < unpaid.length && !all && (
            <Bouncy accessibilityRole="button" accessibilityLabel={words.more(unpaid.length - shown.length)} hitSlop={3} onPress={() => router.navigate(`/payments?month=${month}&show=toPay`)} style={styles.flat}>
              <Text size="strong" maxFontSizeMultiplier={1.1} color={colors.white}>
                +{unpaid.length - shown.length}
              </Text>
            </Bouncy>
          )}
        </View>
      )}
    </View>
  );
}

let opened = false; // the first time the app shows the flats, nothing moves

// The gold of a flat that has paid. It lights up when the payment was just added.
function Light() {
  const [glow] = useState(() => new Animated.Value(opened && !isStill() ? 0 : 1));
  useEffect(() => {
    Animated.timing(glow, { toValue: 1, duration: 450, delay: 250, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
    const timer = setTimeout(() => (opened = true), 1000);
    return () => clearTimeout(timer);
  }, [glow]);
  return <Animated.View style={[styles.light, { opacity: glow, transform: [{ scale: glow }] }]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: space.xs },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sample: { width: 16, height: 14, borderWidth: 1.5, borderRadius: 4, overflow: 'hidden' },
  flats: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  flat: { minWidth: 48, maxWidth: '100%', height: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderWidth: 1.5, borderColor: colors.track, borderRadius: 10, overflow: 'hidden' },
  paid: { borderColor: colors.gold, backgroundColor: colors.gold },
  unpaid: { borderColor: colors.white },
  part: { position: 'absolute', left: 0, bottom: 0, width: '50%', height: 5, backgroundColor: colors.gold },
  light: { position: 'absolute', top: -1.5, left: -1.5, right: -1.5, bottom: -1.5, borderRadius: 10, backgroundColor: colors.gold },
});
