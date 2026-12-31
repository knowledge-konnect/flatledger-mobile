import { router } from 'expo-router';
import { canEdit, type Session } from '@/api/client';
import { isSetupDone } from '@/api/setup';

// Clears the start screens, so Back does not return to them
export function openApp(screen: '/' | '/login' | '/home' | '/setup' | '/ready' | '/password?first=yes') {
  if (router.canDismiss()) router.dismissAll();
  router.replace(screen);
}

// Where a person who is logged in goes first
export async function firstScreen(session: Session) {
  if (session.forcePasswordChange) return '/password?first=yes';
  return canEdit() && !(await isSetupDone()) ? '/setup' : '/home';
}
