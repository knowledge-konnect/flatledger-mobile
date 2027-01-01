import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { CheckCircleIcon } from '@/icons';
import { colors, radius, space } from '@/theme';
import { onToast, type ToastMessage } from '@/toast';

export function Toast() {
  const [toast, setToast] = useState<ToastMessage>();
  const { bottom } = useSafeAreaInsets();

  useEffect(() => onToast(setToast), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), toast.undo ? 6000 : 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  const { message, undo } = toast;
  return (
    <Pressable
      accessibilityLiveRegion="polite"
      accessibilityRole={undo ? 'button' : undefined}
      disabled={!undo}
      onPress={() => {
        setToast(undefined);
        undo?.();
      }}
      style={[styles.toast, { bottom: bottom + 88 }]}
    >
      {message === text.saved && <CheckCircleIcon size={24} color={colors.progress} weight="fill" />}
      <Text size="strong" color={colors.white} style={{ flex: 1 }}>
        {message}
      </Text>
      {undo && (
        <Text size="strong" color={colors.progress}>
          {text.undo}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: space.l, right: space.l, minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s, borderRadius: radius.m, backgroundColor: colors.text },
});
