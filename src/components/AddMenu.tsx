import { type Href, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconBadge } from '@/components/IconBadge';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { BankIcon, CaretRightIcon, HandCoinsIcon, type Icon, ReceiptIcon } from '@/icons';
import { colors, space } from '@/theme';

const words = text.addMenu;

const items: { title: string; note: string; icon: Icon; href: Href }[] = [
  { ...words.payment, icon: HandCoinsIcon, href: '/payments?show=toPay' },
  { ...words.expense, icon: ReceiptIcon, href: '/expense/edit' },
  { ...words.income, icon: BankIcon, href: '/income/new' },
];

export function AddMenu({ open, close }: { open: boolean; close: () => void }) {
  return (
    <Sheet title={words.title} open={open} close={close}>
        {items.map(({ title, note, icon, href }) => (
          <Pressable
            key={title}
            accessibilityRole="button"
            onPress={() => {
              close();
              router.navigate(href);
            }}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <IconBadge icon={icon} />
            <View style={{ flex: 1 }}>
              <Text size="strong">{title}</Text>
              <Text size="small" color={colors.muted}>
                {note}
              </Text>
            </View>
            <CaretRightIcon size={20} color={colors.muted} />
          </Pressable>
        ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.m, borderTopWidth: 1, borderColor: colors.border },
});
