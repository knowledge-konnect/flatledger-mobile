import type { Icon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { colors } from '@/theme';

type Props = { title: string; amount: number; note: string; icon: Icon; onPress: () => void };

export function StatTile({ title, amount, note, icon: Icon, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.7 : 1 })}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 4 }}>
          <Text size="small" color={colors.muted} style={{ flexShrink: 1 }}>
            {title}
          </Text>
          <Icon size={22} color={colors.green} />
        </View>
        <Text size="amount" numberOfLines={1} adjustsFontSizeToFit>
          {rupees(amount)}
        </Text>
        <Text size="small" color={colors.muted}>
          {note}
        </Text>
      </Card>
    </Pressable>
  );
}
