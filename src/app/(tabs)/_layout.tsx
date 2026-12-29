import { Tabs } from 'expo-router';
import { TabBar } from '@/components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <TabBar />}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="payments" />
      <Tabs.Screen name="expenses" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
