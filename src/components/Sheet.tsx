import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { XIcon } from '@/icons';
import { colors, maxWidth, radius, space } from '@/theme';

// Slides up from the bottom of the screen
export function Sheet({ title, open, close, children }: PropsWithChildren<{ title: string; open: boolean; close: () => void }>) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={styles.shade}>
        <Pressable accessibilityLabel={text.close} onPress={close} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.top}>
            <Text size="heading" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </Text>
            <IconButton icon={XIcon} label={text.close} onPress={close} />
          </View>
          {children}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.55)' },
  sheet: { width: '100%', maxWidth, alignSelf: 'center', paddingHorizontal: space.l, paddingVertical: space.m, backgroundColor: colors.card, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l },
  top: { flexDirection: 'row', alignItems: 'center' },
});
