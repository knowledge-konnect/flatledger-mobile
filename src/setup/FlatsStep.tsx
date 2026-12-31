import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Choices } from '@/components/Choices';
import { Field } from '@/components/Field';
import { Stepper } from '@/components/Stepper';
import { Text } from '@/components/Text';
import { text } from '@/en';
import { allFloors, type Draft, flatNumbers, type NumberStyle } from '@/setup/draft';
import { type StepProps, StepScreen } from '@/setup/StepScreen';
import { colors, radius, space } from '@/theme';

const words = text.setup.flats;
const styleOptions = (['101', '1A', '1'] as NumberStyle[]).map((value) => ({ value, title: words.style[value] }));

const mostFlats = 50; // the biggest plan

export function FlatsStep({ draft, change, next, back }: StepProps) {
  const [typed, setTyped] = useState('');
  const flats = flatNumbers(draft);
  const extra = typed.trim().toUpperCase();
  const exists = flats.includes(extra);
  const tooMany = flats.length > mostFlats;
  const isNew = !draft.saved.length;

  // New numbers are made, so earlier removals no longer apply
  const reshape = (changes: Partial<Draft>) => change({ ...changes, removed: [] });
  const toggle = (flat: string) => change({ removed: draft.removed.includes(flat) ? draft.removed.filter((n) => n !== flat) : [...draft.removed, flat] });
  const addExtra = () => {
    change(draft.removed.includes(extra) ? { removed: draft.removed.filter((n) => n !== extra) } : { extra: [...draft.extra, extra] });
    setTyped('');
  };

  const chip = (flat: string, on: boolean, onPress: () => void) => (
    <Pressable key={flat} accessibilityRole="checkbox" accessibilityLabel={text.flat(flat)} accessibilityState={{ checked: on }} onPress={onPress} style={[styles.chip, on ? styles.on : styles.off]}>
      <Text size="strong" color={on ? colors.green : colors.muted} style={!on && styles.crossed}>
        {flat}
      </Text>
    </Pressable>
  );

  return (
    <StepScreen
      step="flats"
      back={back}
      title={words.title}
      body={words.body}
      footer={
        <>
          {tooMany && (
            <Text color={colors.red} style={{ textAlign: 'center' }}>
              {words.tooMany(mostFlats)}
            </Text>
          )}
          <Button title={words.next(flats.length)} disabled={!flats.length || exists || tooMany} onPress={next} />
        </>
      }
    >
      {isNew && <Card>
        <Stepper label={words.floors} value={draft.floors} max={15} onChange={(floors) => reshape({ floors })} />
        <Stepper label={words.perFloor} value={draft.perFloor} max={12} onChange={(perFloor) => reshape({ perFloor })} />
        <View style={styles.ground}>
          <Text size="strong" style={{ flex: 1 }}>
            {words.ground}
          </Text>
          <Switch
            accessibilityLabel={words.ground}
            value={draft.ground}
            onValueChange={(ground) => reshape({ ground })}
            trackColor={{ true: colors.green, false: colors.dot }}
            thumbColor={colors.white}
          />
        </View>
      </Card>}
      {isNew && <Choices label={words.numbers} options={styleOptions} value={draft.style} onChange={(style) => reshape({ style })} />}
      <View style={{ gap: space.m }}>
        <View>
          <Text size="strong">{words.yours(flats.length)}</Text>
          <Text size="small" color={colors.muted}>
            {isNew ? words.tapToRemove : words.alreadySaved}
          </Text>
        </View>
        {!isNew && (
          <View style={styles.chips}>
            {draft.saved.map((flat) => (
              <View key={flat} style={[styles.chip, styles.on]}>
                <Text size="strong" color={colors.green}>
                  {flat}
                </Text>
              </View>
            ))}
          </View>
        )}
        {isNew && allFloors(draft).map((row) => (
          <View key={row.floor} style={{ gap: space.xs }}>
            <Text size="small" color={colors.muted}>
              {row.floor ? words.floor(row.floor) : words.groundFloor}
            </Text>
            <View style={styles.chips}>{row.flats.map((flat) => chip(flat, !draft.removed.includes(flat), () => toggle(flat)))}</View>
          </View>
        ))}
        {draft.extra.length > 0 && <View style={styles.chips}>{draft.extra.map((flat) => chip(flat, true, () => change({ extra: draft.extra.filter((n) => n !== flat) })))}</View>}
      </View>
      <Field label={words.extra} placeholder={words.extraExample} value={typed} onChangeText={setTyped} maxLength={10} autoCapitalize="characters" error={exists ? words.exists(extra) : undefined} />
      {extra !== '' && !exists && <Button title={words.add(extra)} kind="outline" onPress={addExtra} />}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  ground: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.s },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  chip: { minWidth: 62, minHeight: 48, paddingHorizontal: space.s, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderRadius: radius.s },
  on: { borderColor: colors.green, backgroundColor: colors.mint },
  off: { borderColor: colors.dot, borderStyle: 'dashed' },
  crossed: { textDecorationLine: 'line-through' },
});
