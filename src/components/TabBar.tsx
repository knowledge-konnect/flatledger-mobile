import { type Href, router, usePathname } from 'expo-router';
import { HandCoinsIcon, HouseIcon, type Icon, ListIcon, PlusIcon, ReceiptIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canEdit } from '@/api/client';
import { AddMenu } from '@/components/AddMenu';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, fonts, space } from '@/theme';

function Tab({ href, title, icon: Icon }: { href: Href; title: string; icon: Icon }) {
  const on = usePathname() === href;
  const color = on ? colors.green : colors.muted;
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => router.navigate(href)} style={styles.tab}>
      <Icon size={26} color={color} weight={on ? 'fill' : 'regular'} />
      <Text size="small" color={color} maxFontSizeMultiplier={1.2} style={on && { fontFamily: fonts.bold }}>
        {title}
      </Text>
    </Pressable>
  );
}

export function TabBar() {
  const [adding, setAdding] = useState(false);
  return (
    <SafeAreaView edges={['bottom']} style={styles.bar}>
      <Tab href="/home" title={text.tabs.home} icon={HouseIcon} />
      <Tab href="/payments" title={text.tabs.payments} icon={HandCoinsIcon} />
      {canEdit() && (
        <Pressable accessibilityRole="button" accessibilityLabel={text.tabs.add} onPress={() => setAdding(true)} style={styles.add}>
          <PlusIcon size={28} color={colors.white} weight="bold" />
        </Pressable>
      )}
      <Tab href="/expenses" title={text.tabs.expenses} icon={ReceiptIcon} />
      <Tab href="/more" title={text.tabs.more} icon={ListIcon} />
      <AddMenu open={adding} close={() => setAdding(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs, backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border },
  tab: { flexGrow: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 2 },
  add: { width: 56, height: 56, marginHorizontal: space.xs, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
});
