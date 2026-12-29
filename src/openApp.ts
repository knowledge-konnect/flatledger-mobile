import { router } from 'expo-router';

// Clears the start screens, so Back does not return to them
export function openApp(screen: '/home' | '/setup' | '/ready') {
  if (router.canDismiss()) router.dismissAll();
  router.replace(screen);
}
