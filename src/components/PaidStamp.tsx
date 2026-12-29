import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { shortDay } from '@/format';
import { colors, fonts } from '@/theme';

// Round seal with the date. tilt makes stamps in a list look hand stamped.
export function PaidStamp({ date, tilt = 0 }: { date: string; tilt?: number }) {
  return (
    <View accessible accessibilityLabel={text.paidOn(shortDay(date))} style={[styles.seal, { transform: [{ rotate: `${-8 - (tilt % 4) * 2}deg` }] }]}>
      <Text color={colors.green} maxFontSizeMultiplier={1} style={styles.word}>
        {text.stamp}
      </Text>
      <Text color={colors.green} maxFontSizeMultiplier={1} style={styles.date}>
        {shortDay(date)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seal: { width: 54, height: 54, borderWidth: 2, borderRadius: 27, borderColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  word: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 15, letterSpacing: 0.5 },
  date: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 14 },
});
