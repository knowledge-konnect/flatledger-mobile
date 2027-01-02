import { type Href, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Bouncy } from '@/components/Bouncy';
import { Text } from '@/components/Text';
import { CaretRightIcon, type Icon } from '@/icons';
import { colors, radius, space } from '@/theme';

// A quicker way to do what is on this page
export function LinkRow({ title, note, icon: Icon, href }: { title: string; note?: string; icon: Icon; href: Href }) {
  return (
    <Bouncy accessibilityRole="button" onPress={() => router.push(href)} style={styles.row}>
      <Icon size={22} color={colors.green} />
      <View style={{ flex: 1 }}>
        <Text size="strong" color={colors.green}>
          {title}
        </Text>
        {note && (
          <Text size="small" color={colors.muted}>
            {note}
          </Text>
        )}
      </View>
      <CaretRightIcon size={18} color={colors.green} />
    </Bouncy>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: 16, paddingVertical: space.s, borderRadius: radius.m, backgroundColor: colors.tabGreen },
});
