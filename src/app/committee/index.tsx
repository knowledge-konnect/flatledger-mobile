import { router } from 'expo-router';
import { CaretRightIcon, PlusIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { getCommittee } from '@/api/committee';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.committee;

export default function Committee() {
  const { data: members, failed, load } = useLoad(getCommittee);
  if (!members || failed) return <Loading failed={failed} retry={load} />;
  return (
    <Screen
      header={
        <TopBar title={words.title}>
          <Button title={words.add} icon={PlusIcon} kind="small" onPress={() => router.push('/committee/edit')} />
        </TopBar>
      }
    >
      <Text color={colors.muted}>{words.body}</Text>
      <View style={styles.list}>
        {members.map(({ id, name, email, role }, i) => (
          <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/committee/edit?id=${id}`)} style={[styles.row, i > 0 && styles.line]}>
            <View style={{ flex: 1 }}>
              <Text size="strong">{name}</Text>
              {email !== '' && (
                <Text size="small" color={colors.muted}>
                  {email}
                </Text>
              )}
              <Text size="small" color={colors.green}>
                {words.roles[role]}
              </Text>
            </View>
            <CaretRightIcon size={20} color={colors.muted} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.l, backgroundColor: colors.card },
  row: { minHeight: 84, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
