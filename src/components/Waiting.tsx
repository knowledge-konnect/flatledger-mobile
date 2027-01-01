import { usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BusyWindows } from '@/components/BusyWindows';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';
import { useWaiting } from '@/useWaiting';

// A small note above the tabs or the button at the bottom of any screen, but not on the opening one, which says it itself
export function Waiting() {
  const waiting = useWaiting();
  const { bottom } = useSafeAreaInsets();
  const opening = usePathname() === '/';
  if (!waiting || opening) return null;
  return (
    <View pointerEvents="none" accessibilityLiveRegion="polite" style={[styles.place, { bottom: bottom + 92 }]}>
      <View style={styles.note}>
        <BusyWindows />
        <Text size="small" color={colors.white} style={{ flexShrink: 1 }}>
          {text.updating}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: space.l, right: space.l, alignItems: 'center' },
  note: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, paddingVertical: space.s, borderRadius: 21, backgroundColor: colors.noteGreen, boxShadow: '0 6px 18px rgba(15, 23, 42, 0.25)' },
});
