import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { AmountStep } from '@/setup/AmountStep';
import { CheckStep } from '@/setup/CheckStep';
import { type Draft, loadDraft, saveDraft, type StepName, steps } from '@/setup/draft';
import { DuesStep } from '@/setup/DuesStep';
import { FlatsStep } from '@/setup/FlatsStep';
import { MoneyStep } from '@/setup/MoneyStep';
import { StartStep } from '@/setup/StartStep';
import { Loading } from '@/components/Loading';

const screens = { amount: AmountStep, flats: FlatsStep, start: StartStep, money: MoneyStep, dues: DuesStep, check: CheckStep };

const move = (step: StepName, by: number) => steps[steps.indexOf(step) + by];

// There is no way to Home from here until the last step is finished
export default function SetupScreen() {
  const [draft, setDraft] = useState<Draft>();

  const [failed, setFailed] = useState(false);

  const load = () => {
    setFailed(false);
    loadDraft().then(setDraft, () => setFailed(true));
  };
  useEffect(load, []);

  useEffect(() => {
    if (draft) saveDraft(draft).catch(() => {});
  }, [draft]);

  const change = (changes: Partial<Draft>) => setDraft((old) => old && { ...old, ...changes });
  const step = draft?.step ?? 'amount';
  const canGoBack = step !== 'amount' || !!draft?.editing;
  const back = () => change(draft?.editing ? { step: 'check', editing: false } : { step: move(step, -1) });

  // The phone's own back button goes to the step before
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) back();
      return canGoBack;
    });
    return () => listener.remove();
  });

  if (!draft) return <Loading failed={failed} retry={load} />;
  const Step = screens[step];
  const next = (changes?: Partial<Draft>) => change({ ...changes, step: draft.editing ? 'check' : move(step, 1), editing: false });
  return <Step key={step} draft={draft} change={change} next={next} back={canGoBack ? back : undefined} />;
}
