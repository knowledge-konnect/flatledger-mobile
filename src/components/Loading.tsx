import { ActivityIndicator, View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { colors, space } from '@/theme';

export function Loading({ failed, retry }: { failed: boolean; retry: () => void }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.l, backgroundColor: colors.page }}>
      {failed ? (
        <>
          <Text style={{ textAlign: 'center' }}>{text.loadFailed}</Text>
          <Button title={text.tryAgain} onPress={retry} />
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.green} />
      )}
    </View>
  );
}
