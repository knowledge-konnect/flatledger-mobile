import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { text } from '@/en';

export type ToastMessage = { message: string; undo?: () => void };

let show: (toast: ToastMessage) => void = () => {};

export const onToast = (listener: typeof show) => {
  show = listener;
};

// A short message at the bottom of any screen
export function showToast(message: string, undo?: () => void) {
  show({ message, undo });
  if (message === text.saved) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function savedAndBack() {
  showToast(text.saved);
  router.back();
}
