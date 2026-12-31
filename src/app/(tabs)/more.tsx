import { type Href, router } from 'expo-router';
import { BankIcon, BuildingsIcon, CalendarIcon, CaretRightIcon, FileTextIcon, type Icon, MapPinIcon, SignOutIcon, TranslateIcon, UserIcon, UsersThreeIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { logOut } from '@/api/account';
import { canEdit } from '@/api/client';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { colors, radius, space } from '@/theme';

const words = text.more;

type Link = { title: string; note: string; icon: Icon; href: Href; forAdmin?: boolean }; // forAdmin: not for people who can only see

const society: Link[] = [
  { ...words.flats, icon: BuildingsIcon, href: '/flats' },
  { ...words.report, icon: FileTextIcon, href: '/report' },
  { ...words.income, icon: BankIcon, href: '/income' },
];

const settings: Link[] = [
  { ...words.bill, icon: CalendarIcon, href: '/bill', forAdmin: true },
  { ...words.society, icon: MapPinIcon, href: '/society-details', forAdmin: true },
  { ...words.committee, icon: UsersThreeIcon, href: '/committee', forAdmin: true },
  { ...words.account, icon: UserIcon, href: '/account' },
];

function Row({ link: { title, note, icon: Icon, href }, first }: { link: Link; first: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)} style={[styles.row, !first && styles.line]}>
      <Icon size={26} color={colors.green} />
      <View style={{ flex: 1 }}>
        <Text size="strong">{title}</Text>
        <Text size="small" color={colors.muted}>
          {note}
        </Text>
      </View>
      <CaretRightIcon size={20} color={colors.muted} />
    </Pressable>
  );
}

export default function More() {
  const forMe = (links: Link[]) => links.filter((link) => canEdit() || !link.forAdmin);
  const leave = () => logOut().finally(() => openApp('/'));
  return (
    <Screen inTabs header={<TopBar tab title={text.tabs.more} />}>
      {[society, settings].map(forMe).map((links) => (
        <View key={links[0].title} style={styles.list}>
          {links.map((link, i) => (
            <Row key={link.title} link={link} first={!i} />
          ))}
        </View>
      ))}
      <View style={[styles.list, styles.row]}>
        <TranslateIcon size={26} color={colors.green} />
        <View style={{ flex: 1 }}>
          <Text size="strong">{words.language}</Text>
          <Text size="small" color={colors.muted}>
            {words.teluguSoon}
          </Text>
        </View>
        <Text color={colors.muted}>{words.english}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={leave} style={[styles.list, styles.row]}>
        <SignOutIcon size={26} color={colors.red} />
        <Text size="strong" color={colors.red}>
          {words.logOut}
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
