import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { getCommittee } from '@/api/committee';
import { Button } from '@/components/Button';
import { IconBadge } from '@/components/IconBadge';
import { Loading } from '@/components/Loading';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { CaretRightIcon, PlusIcon, UserIcon } from '@/icons';
import { box, colors, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.committee;

export default function Committee() {
  const { data: members, failed, load, pull } = useLoad(getCommittee);
  if (!members || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen
      pull={pull}
      header={
        <TopBar title={words.title}>
          <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/committee/edit')} />
        </TopBar>
      }
    >
      <Text color={colors.muted}>{words.body}</Text>
      <View style={styles.list}>
        {members.map(({ id, name, email, role }, i) => (
          <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/committee/edit?id=${id}`)} style={({ pressed }) => [styles.row, i > 0 && styles.line, pressed && { backgroundColor: colors.mint }]}>
            <IconBadge icon={UserIcon} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text size="strong">{name}</Text>
              {email !== '' && (
                <Text size="small" color={colors.muted}>
                  {email}
                </Text>
              )}
              <Pill title={words.shortRoles[role]} tone={role === 'viewer' ? 'plain' : 'paid'} />
            </View>
            <CaretRightIcon size={20} color={colors.muted} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { ...box, overflow: 'hidden' },
  row: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
