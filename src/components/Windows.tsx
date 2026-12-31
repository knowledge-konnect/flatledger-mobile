import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/theme';

// The society's building at night: one window for each flat, lit when the flat has paid
export function Windows({ paid }: { paid: boolean[] }) {
  const size = paid.length > 24 ? styles.small : styles.big;
  return (
    <View style={styles.building}>
      {paid.map((on, i) => (
        <View key={i} style={[size, on ? styles.on : styles.off]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  building: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  big: { width: 26, height: 30, borderRadius: 5 },
  small: { width: 18, height: 21, borderRadius: 4 },
  on: { backgroundColor: colors.progress },
  off: { backgroundColor: colors.track },
});
