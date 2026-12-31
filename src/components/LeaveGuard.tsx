import { usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { text } from '@/en';
import { space } from '@/theme';

// Asks before Back throws away what was typed
export function LeaveGuard({ when, onLeave }: { when: boolean; onLeave?: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [leave, setLeave] = useState<() => void>();
  usePreventRemove(when && !leaving, ({ repeat }) => setLeave(() => repeat));

  const stay = () => setLeave(undefined);
  return (
    <Sheet title={text.leave.title} open={!!leave} close={stay}>
      <View style={{ gap: space.m, paddingTop: space.s }}>
        <Button title={text.leave.stay} onPress={stay} />
        <Button
          title={text.leave.go}
          kind="danger"
          onPress={() => {
            setLeaving(true);
            stay();
            onLeave?.();
            leave?.();
          }}
        />
      </View>
    </Sheet>
  );
}
