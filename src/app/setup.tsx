import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { AmountStep } from '@/setup/AmountStep';
import { CheckStep } from '@/setup/CheckStep';
import { type Draft, loadDraft, newDraft, saveDraft } from '@/setup/draft';
import { DuesStep } from '@/setup/DuesStep';
import { FlatsStep } from '@/setup/FlatsStep';
import { MoneyStep } from '@/setup/MoneyStep';
import { lastStep } from '@/setup/StepScreen';

const steps = [AmountStep, FlatsStep, MoneyStep, DuesStep, CheckStep];

// There is no way to Home from here until the last step is finished
export default function SetupScreen() {
  const [draft, setDraft] = useState<Draft>();

  useEffect(() => {
    loadDraft().then(
      (saved) => setDraft(saved ?? newDraft),
      () => setDraft(newDraft),
    );
  }, []);

  useEffect(() => {
    if (draft) saveDraft(draft).catch(() => {});
  }, [draft]);

  const change = (changes: Partial<Draft>) => setDraft((old) => old && { ...old, ...changes });
  const step = draft?.step ?? 1;
  const canGoBack = step > 1 || !!draft?.editing;
  const back = () => change(draft?.editing ? { step: lastStep, editing: false } : { step: step - 1 });

  // The phone's own back button goes to the step before
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) back();
      return canGoBack;
    });
    return () => listener.remove();
  });

  if (!draft) return null;
  const Step = steps[step - 1];
  const next = (changes?: Partial<Draft>) => change({ ...changes, step: draft.editing ? lastStep : step + 1, editing: false });
  return <Step key={step} draft={draft} change={change} next={next} back={canGoBack ? back : undefined} />;
}
