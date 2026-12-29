import { XIcon } from 'phosphor-react-native';
import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, radius, space } from '@/theme';

// Slides up from the bottom of the screen
export function Sheet({ title, open, close, children }: PropsWithChildren<{ title: string; open: boolean; close: () => void }>) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
      <Pressable accessibilityLabel={text.close} onPress={close} style={styles.shade} />
      <SafeAreaView edges={['bottom']} style={styles.sheet}>
        <View style={styles.top}>
          <Text size="heading" accessibilityRole="header" style={{ flex: 1 }}>
            {title}
          </Text>
          <IconButton icon={XIcon} label={text.close} onPress={close} />
        </View>
        {children}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)' },
  sheet: { paddingHorizontal: space.l, paddingVertical: space.m, backgroundColor: colors.card, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l, marginTop: -radius.l },
  top: { flexDirection: 'row', alignItems: 'center' },
});
