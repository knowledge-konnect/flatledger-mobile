import { type Href, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { logOut } from '@/api/account';
import { canEdit } from '@/api/client';
import { getPlan } from '@/api/society';
import { Bouncy } from '@/components/Bouncy';
import { IconBadge } from '@/components/IconBadge';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay } from '@/format';
import { BankIcon, BookOpenIcon, BuildingsIcon, CalendarIcon, CaretRightIcon, CrownSimpleIcon, FileTextIcon, FlagIcon, type Icon, LockIcon, MapPinIcon, QuestionIcon, ScrollIcon, SignOutIcon, TranslateIcon, UserIcon, UsersThreeIcon } from '@/icons';
import { openApp } from '@/openApp';
import { box, colors, space } from '@/theme';
import { showToast } from '@/toast';
import { useLoad } from '@/useLoad';

const words = text.more;

// web opens outside the app. forAdmin: not for people who can only see.
type Link = { title: string; note?: string; icon: Icon; href?: Href; web?: string; forAdmin?: boolean };

const society: Link[] = [
  { ...words.flats, icon: BuildingsIcon, href: '/flats' },
  { ...words.report, icon: FileTextIcon, href: '/report' },
  { ...words.cashBook, icon: BookOpenIcon, href: '/cash-book' },
  { ...words.income, icon: BankIcon, href: '/income' },
];

const settings: Link[] = [
  { ...words.bill, icon: CalendarIcon, href: '/bill', forAdmin: true },
  { ...words.start, icon: FlagIcon, href: '/starting-balance' },
  { ...words.society, icon: MapPinIcon, href: '/society-details', forAdmin: true },
  { ...words.committee, icon: UsersThreeIcon, href: '/committee', forAdmin: true },
  { ...words.account, icon: UserIcon, href: '/account' },
];

const help: Link[] = [
  { ...words.help, icon: QuestionIcon, web: 'mailto:support@flatledger.in' },
  { title: words.privacy, icon: LockIcon, web: 'https://www.flatledger.in/privacy' },
  { title: words.terms, icon: ScrollIcon, web: 'https://www.flatledger.in/terms' },
];

function Row({ link: { title, note, icon, href, web }, first }: { link: Link; first: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => (web ? Linking.openURL(web).catch(() => showToast(web.replace('mailto:', ''))) : href && router.push(href))} style={({ pressed }) => [styles.row, !first && styles.line, pressed && { backgroundColor: colors.mint }]}>
      <IconBadge icon={icon} />
      <View style={{ flex: 1 }}>
        <Text size="strong">{title}</Text>
        {note && (
          <Text size="small" color={colors.muted}>
            {note}
          </Text>
        )}
      </View>
      <CaretRightIcon size={20} color={colors.muted} />
    </Pressable>
  );
}

export default function More() {
  const forMe = (links: Link[]) => links.filter((link) => canEdit() || !link.forAdmin);
  const { data: plan } = useLoad(getPlan);
  const leave = () => logOut().finally(() => openApp('/'));
  return (
    <Screen inTabs header={<TopBar tab title={text.tabs.more} />}>
      <View style={styles.tiles}>
        {society.map(({ title, note, icon, href }) => (
          <Bouncy key={title} accessibilityRole="button" accessibilityHint={note} onPress={() => href && router.push(href)} style={styles.tile}>
            <IconBadge icon={icon} />
            <Text size="strong" style={{ flex: 1 }}>
              {title}
            </Text>
          </Bouncy>
        ))}
      </View>
      <Text size="small" color={colors.muted} accessibilityRole="header">
        {words.settings}
      </Text>
      {[settings, help].map(forMe).map((links) => (
        <View key={links[0].title} style={styles.list}>
          {links.map((link, i) => (
            <Row key={link.title} link={link} first={!i} />
          ))}
        </View>
      ))}
      {plan && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/plan')} style={({ pressed }) => [styles.list, styles.row, pressed && { backgroundColor: colors.mint }]}>
          <IconBadge icon={CrownSimpleIcon} />
          <View style={{ flex: 1 }}>
            <Text size="strong">{text.plan.title}</Text>
            <Text size="small" color={plan.ended ? colors.red : colors.muted}>
              {plan.ended ? text.plan.ended : plan.endsOn ? (plan.trial ? text.plan.trial : text.plan.paid)(fullDay(plan.endsOn)) : text.plan.active}
            </Text>
          </View>
          <CaretRightIcon size={20} color={colors.muted} />
        </Pressable>
      )}
      <View style={[styles.list, styles.row]}>
        <IconBadge icon={TranslateIcon} />
        <View style={{ flex: 1 }}>
          <Text size="strong">{words.language}</Text>
          <Text size="small" color={colors.muted}>
            {words.teluguSoon}
          </Text>
        </View>
        <Text color={colors.muted}>{words.english}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={leave} style={({ pressed }) => [styles.list, styles.row, pressed && { opacity: 0.6 }]}>
        <SignOutIcon size={26} color={colors.red} />
        <Text size="strong" color={colors.red}>
          {words.logOut}
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  tile: { ...box, width: '45%', flexGrow: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space.s, padding: 10 },
  list: { ...box, overflow: 'hidden' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
