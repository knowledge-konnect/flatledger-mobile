import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { onLoggedOut } from '@/api/client';
import { Toast } from '@/components/Toast';
import { Waiting } from '@/components/Waiting';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { loadSaved } from '@/saved';
import { colors, maxWidth } from '@/theme';
import { showToast } from '@/toast';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  const [savedReady, setSavedReady] = useState(false);
  const ready = (loaded || !!error) && savedReady;

  useEffect(() => {
    loadSaved().finally(() => setSavedReady(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(
    () =>
      onLoggedOut(() => {
        openApp('/login');
        showToast(text.login.again);
      }),
    [],
  );

  if (!ready) return null;
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: colors.page }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, width: '100%', maxWidth }}>
        <Stack screenOptions={{ headerShown: false }} />
        <Toast />
        <Waiting />
      </View>
    </View>
  );
}
