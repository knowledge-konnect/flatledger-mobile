import { useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { canEdit } from '@/api/client';
import { canPay, getPlanAndPrices, startPaying } from '@/api/plans';
import { Card } from '@/components/Card';
import { Choices } from '@/components/Choices';
import { Loading } from '@/components/Loading';
import { SaveFooter } from '@/components/SaveFooter';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TopBar } from '@/components/TopBar';
import { text } from '@/en';
import { fullDay, rupees } from '@/format';
import { colors } from '@/theme';
import { showToast } from '@/toast';
import { useLoad } from '@/useLoad';
import { useSave } from '@/useSave';

const words = text.plan;

// Paying happens on our website, in the phone's browser
export default function PlanPage() {
  const { data, failed, load, pull } = useLoad(getPlanAndPrices);
  const { run, clear, ...saving } = useSave();
  const [months, setMonths] = useState(1);
  const [flats, setFlats] = useState<number>();
  const paying = useRef<{ endsOn?: string }>(undefined); // the plan before paying

  useEffect(() => {
    const back = AppState.addEventListener('change', (state) => state === 'active' && paying.current && load());
    return () => back.remove();
  }, [load]);

  const plan = data?.plan;
  useEffect(() => {
    if (!plan?.endsOn || !paying.current || plan.ended || plan.endsOn === paying.current.endsOn) return;
    paying.current = undefined;
    setFlats(undefined); // so Pay is not pressed twice by mistake
    showToast(words.done(fullDay(plan.endsOn)));
  }, [plan]);

  if (!data || !plan || failed) return <Loading failed={failed} retry={load} />;
  const { ended, trial, endsOn } = plan;
  const offers = data.prices.filter((price) => price.months === months);
  const chosen = offers.find((price) => price.flats === flats);
  const [month, year] = [1, 12].map((length) => data.prices.find((price) => price.months === length)?.price ?? 0);
  const monthsFree = month && year ? Math.round(12 - year / month) : 0;
  const payer = canPay && canEdit();

  const pick = (most: number) => {
    clear();
    setFlats(most);
  };
  const pay = () =>
    chosen &&
    run(
      () => startPaying(chosen.id),
      (page) => {
        paying.current = { endsOn };
        clear();
        Linking.openURL(page).catch(() => showToast(words.noBrowser));
      },
      words.payFailed,
    );

  return (
    <Screen pull={pull} header={<TopBar title={words.title} />} footer={payer && <SaveFooter saving={saving} title={words.pay(rupees(chosen?.price ?? 0))} missing={!chosen && words.choose} onPress={pay} />}>
      <Card>
        <Text size="title" color={ended ? colors.red : colors.text}>
          {ended ? words.over : endsOn ? (trial ? words.trial : words.paid)(fullDay(endsOn)) : words.active}
        </Text>
        <Text color={colors.muted}>{ended ? (payer ? words.overNote : words.overSee) : payer ? words.early : words.allOpen}</Text>
      </Card>
      {payer && (
        <>
          <Choices
            label={words.howLong}
            options={[
              { value: 1, title: words.month },
              { value: 12, title: monthsFree > 0 ? words.yearFree(monthsFree) : words.year },
            ]}
            value={months}
            onChange={setMonths}
          />
          <Choices label={words.howMany} options={offers.map((offer) => ({ value: offer.flats, title: words.offer(offer.flats, rupees(offer.price)) }))} value={flats} onChange={pick} />
          <Text color={colors.muted}>{words.how}</Text>
        </>
      )}
      {!canEdit() && <Text color={colors.muted}>{words.askAdmin}</Text>}
    </Screen>
  );
}
