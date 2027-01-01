import { type Href, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { BankIcon, BuildingsIcon, FileTextIcon, HandCoinsIcon, type Icon, ReceiptIcon } from '@/icons';
import { box, colors, radius, space } from '@/theme';

const words = text.quick;

type Action = { title: string; label: string; icon: Icon; href: Href };

const add: Action[] = [
  { ...words.payment, icon: HandCoinsIcon, href: '/payments?show=toPay' },
  { ...words.expense, icon: ReceiptIcon, href: '/expense/edit' },
];
const see: Action[] = [
  { ...words.flats, icon: BuildingsIcon, href: '/flats' },
  { ...words.report, icon: FileTextIcon, href: '/report' },
];
const income: Action = { ...words.income, icon: BankIcon, href: '/income' };

// The things done most often, one touch from Home
export function QuickActions() {
  return (
    <View style={styles.row}>
      {(canEdit() ? [...add, ...see] : [...see, income]).map(({ title, label, icon: Icon, href }) => (
        <Pressable key={title} accessibilityRole="button" accessibilityLabel={label} onPress={() => router.navigate(href)} style={({ pressed }) => [styles.action, pressed && { backgroundColor: colors.mint }]}>
          <View style={styles.icon}>
            <Icon size={24} color={colors.green} />
          </View>
          <Text size="small" maxFontSizeMultiplier={1.1} numberOfLines={1}>
            {title}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { ...box, flexDirection: 'row', padding: space.xs },
  action: { flex: 1, minHeight: 88, alignItems: 'center', justifyContent: 'center', gap: space.s, borderRadius: radius.m },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.m, backgroundColor: colors.mint },
});
