import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// White clock and battery, while a screen with a green top is open
export function LightStatus() {
  return useIsFocused() && <StatusBar style="light" />;
}
