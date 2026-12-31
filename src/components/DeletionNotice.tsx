import { router } from 'expo-router';
import { canEdit } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { fullDay } from '@/format';
import { colors } from '@/theme';

// Everyone in the society sees that it will be deleted, and any admin can stop it
export function DeletionNotice({ date }: { date?: string }) {
  if (!date) return null;
  return (
    <Card>
      <Text size="strong" color={colors.red}>
        {text.deletion.notice(fullDay(date))}
      </Text>
      {canEdit() && <Button title={text.deletion.open} kind="small" onPress={() => router.push('/delete-account')} />}
    </Card>
  );
}
