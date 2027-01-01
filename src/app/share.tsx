import { useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { type ComponentRef, useCallback, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { getReport } from '@/api/report';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { monthYear, rupees } from '@/format';
import { EyeSlashIcon, ShareNetworkIcon } from '@/icons';
import { save } from '@/saved';
import { colors, radius, space } from '@/theme';
import { useLoad } from '@/useLoad';

const words = text.share;

export default function ShareMonth() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const { data: report, failed, load } = useLoad(useCallback(() => getReport(month), [month]));
  const card = useRef<ComponentRef<typeof View>>(null);
  const [problem, setProblem] = useState(false);
  if (!report || failed) return <Loading failed={failed} retry={load} />;
  const { society, start, maintenance, otherIncome, spent, left, flats, flatsPaid } = report;

  async function share() {
    setProblem(false);
    try {
      const picture = await captureRef(card, { format: 'png' });
      await Sharing.shareAsync(picture, { mimeType: 'image/png' });
      save('shared', report!.month);
    } catch {
      setProblem(true);
    }
  }

  const line = (name: string, value: string) => (
    <View style={styles.row}>
      <Text style={styles.name}>{name}</Text>
      <Text size="strong">{value}</Text>
    </View>
  );

  return (
    <Screen
      header={<TopBar title={words.title} />}
      footer={
        <View style={{ gap: space.s }}>
          {problem && (
            <Text color={colors.red} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
              {words.failed}
            </Text>
          )}
          <Button title={words.send} icon={ShareNetworkIcon} onPress={share} />
        </View>
      }
    >
      <View ref={card} collapsable={false} style={styles.card}>
        <View style={styles.picture}>
          <Text size="heading">{society}</Text>
          <Text color={colors.muted}>{monthYear(report.month)}</Text>
          <Image source={require('../../assets/pictures/thank-you.png')} resizeMode="contain" style={styles.image} />
        </View>
        <View style={styles.numbers}>
          <Text size="title">{words.paid(flatsPaid, flats)}</Text>
          <ProgressBar part={flatsPaid} total={flats} />
          {line(text.report.start, rupees(start))}
          {line(words.received, `+ ${rupees(maintenance + otherIncome)}`)}
          {line(text.report.spent, `− ${rupees(spent)}`)}
          <View style={styles.left}>
            <Text size="strong" color={colors.white} style={styles.name}>
              {text.report.left}
            </Text>
            <Text size="amount" color={colors.white}>
              {rupees(left)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text size="small" color={colors.muted}>
              {words.thanks}
            </Text>
            <Text size="small" color={colors.muted}>
              flatledger.in
            </Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <EyeSlashIcon size={22} color={colors.green} />
        <Text color={colors.muted} style={{ flex: 1 }}>
          {words.noNames}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderWidth: 2, borderColor: colors.text, borderRadius: radius.l, backgroundColor: colors.card },
  picture: { paddingHorizontal: 16, paddingTop: 16, backgroundColor: colors.mint },
  image: { width: '100%', height: 140 },
  numbers: { gap: space.s, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  name: { flexShrink: 1 },
  left: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m, paddingHorizontal: 16, paddingVertical: space.m, borderRadius: radius.m, backgroundColor: colors.deepGreen },
});
