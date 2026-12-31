import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { colors, space } from '@/theme';
import type { Saving } from '@/useSave';

type Props = { saving: Saving; title: string; missing?: string | false; onPress: () => void };

// missing says what is not filled in yet, in place of the title
export function SaveFooter({ saving, title, missing, onPress }: Props) {
  return (
    <View style={{ gap: space.s }}>
      {saving.problem !== '' && (
        <Text color={colors.red} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
          {saving.problem}
        </Text>
      )}
      <Button title={missing || title} disabled={!!missing} busy={saving.busy} onPress={onPress} />
    </View>
  );
}
