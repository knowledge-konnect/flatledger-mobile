import { type Href, router, usePathname } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { AddMenu } from '@/components/AddMenu';
import { Bouncy } from '@/components/Bouncy';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { HandCoinsIcon, HouseIcon, type Icon, ListIcon, PlusIcon, ReceiptIcon } from '@/icons';
import { colors, fonts, space } from '@/theme';

function Tab({ href, title, icon: Icon }: { href: Href; title: string; icon: Icon }) {
  const on = usePathname() === href;
  const color = on ? colors.green : colors.muted;
  return (
    <Bouncy accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => router.navigate(href)} style={styles.tab}>
      <View style={[styles.icon, on && { backgroundColor: colors.tabGreen }]}>
        <Icon size={26} color={color} weight={on ? 'fill' : 'regular'} />
      </View>
      <Text size="small" color={color} maxFontSizeMultiplier={1.2} style={on && { fontFamily: fonts.bold }}>
        {title}
      </Text>
    </Bouncy>
  );
}

export function TabBar() {
  const [adding, setAdding] = useState(false);
  return (
    <SafeAreaView edges={['bottom']} style={styles.bar}>
      <Tab href="/home" title={text.tabs.home} icon={HouseIcon} />
      <Tab href="/payments" title={text.tabs.payments} icon={HandCoinsIcon} />
      {canEdit() && (
        <Bouncy accessibilityRole="button" accessibilityLabel={text.tabs.add} onPress={() => setAdding(true)} style={styles.add}>
          <PlusIcon size={28} color={colors.white} weight="bold" />
        </Bouncy>
      )}
      <Tab href="/expenses" title={text.tabs.expenses} icon={ReceiptIcon} />
      <Tab href="/more" title={text.tabs.more} icon={ListIcon} />
      <AddMenu open={adding} close={() => setAdding(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs, backgroundColor: colors.card, boxShadow: '0 -4px 18px rgba(15, 23, 42, 0.07)' },
  tab: { flexGrow: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { width: 56, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  add: { width: 56, height: 56, marginHorizontal: space.xs, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green, boxShadow: '0 6px 14px rgba(4, 120, 87, 0.3)' },
});
