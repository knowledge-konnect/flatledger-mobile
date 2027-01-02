import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { canEdit } from '@/api/client';
import { Button } from '@/components/Button';
import { FlatNumber } from '@/components/FlatNumber';
import { Text } from '@/components/Text';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { text } from '@/en';
import { rupees } from '@/format';
import { CheckCircleIcon } from '@/icons';
import { box, colors, space } from '@/theme';
import type { Contact } from '@/usePerson';

const words = text.remind;

type Flat = Contact & { id: string; number: string };
type Props<T> = { flats: T[]; amount: (flat: T) => number; message: (flat: T) => (name: string) => string };

// One WhatsApp message for each flat, and a tick on those that were opened
export function SendList<T extends Flat>({ flats, amount, message }: Props<T>) {
  const [opened, setOpened] = useState<string[]>([]);
  return (
    <View style={box}>
      {flats.map((flat, i) => (
        <View key={flat.id} style={[styles.row, i > 0 && styles.line]}>
          <FlatNumber number={flat.number} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text size="strong" numberOfLines={1} adjustsFontSizeToFit>
              {rupees(amount(flat))}
            </Text>
            <Text size="small" color={colors.muted} numberOfLines={1}>
              {flat.owner || text.payments.noName}
            </Text>
          </View>
          {opened.includes(flat.id) && (
            <View accessible accessibilityLabel={words.opened}>
              <CheckCircleIcon size={24} color={colors.green} weight="fill" />
            </View>
          )}
          {flat.phone || flat.tenantPhone ? (
            <WhatsAppButton small title={words.send} label={words.sendTo(flat.number)} flat={flat} message={message(flat)} onOpened={() => setOpened([...opened, flat.id])} />
          ) : canEdit() && (
            <Button title={words.addPhone} label={words.addPhoneTo(flat.number)} kind="small" onPress={() => router.push(`/flat/edit?id=${flat.id}`)} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: 16, paddingVertical: space.s },
  line: { borderTopWidth: 1, borderColor: colors.border },
});
