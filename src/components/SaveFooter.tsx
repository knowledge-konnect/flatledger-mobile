import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { colors, space } from '@/theme';
import type { Saving } from '@/useSave';

type Props = { saving: Saving; title: string; disabled?: boolean; onPress: () => void };

export function SaveFooter({ saving, title, disabled, onPress }: Props) {
  return (
    <View style={{ gap: space.s }}>
      {saving.problem !== '' && (
        <Text color={colors.red} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
          {saving.problem}
        </Text>
      )}
      <Button title={title} disabled={disabled} busy={saving.busy} onPress={onPress} />
    </View>
  );
}
