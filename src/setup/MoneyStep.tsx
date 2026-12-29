import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { text } from '@/en';
import { type StepProps, StepScreen } from '@/setup/StepScreen';

const words = text.setup.money;

export function MoneyStep({ draft, change, next, back }: StepProps) {
  return (
    <StepScreen
      step={3}
      back={back}
      title={words.title}
      body={words.body}
      footer={
        <>
          <Button title={text.next} disabled={draft.money === null} onPress={next} />
          <Button title={words.zero} kind="link" onPress={() => next({ money: 0 })} />
        </>
      }
    >
      <AmountInput label={words.title} value={draft.money} onChange={(money) => change({ money })} />
    </StepScreen>
  );
}
