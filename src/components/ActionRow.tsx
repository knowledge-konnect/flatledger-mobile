import { StyleSheet, View } from 'react-native';
import { Bouncy } from '@/components/Bouncy';
import { IconBadge } from '@/components/IconBadge';
import { Text } from '@/components/Text';
import type { Icon } from '@/icons';
import { box, radius, space } from '@/theme';

export type Action = { title: string; label?: string; icon: Icon; onPress: () => void };

// What can be done here, as pictures in one row
export function ActionRow({ actions }: { actions: Action[] }) {
  return (
    <View style={styles.row}>
      {actions.map(({ title, label = title, icon, onPress }) => (
        <Bouncy key={title} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.action}>
          <IconBadge icon={icon} />
          <Text size="small" maxFontSizeMultiplier={1.1} numberOfLines={1}>
            {title}
          </Text>
        </Bouncy>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { ...box, flexDirection: 'row', padding: space.xs },
  action: { flex: 1, minHeight: 88, alignItems: 'center', justifyContent: 'center', gap: space.s, borderRadius: radius.m },
});
