import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { today } from '@/dates';
import { text } from '@/en';
import { day } from '@/format';
import { type StepProps, StepScreen } from '@/setup/StepScreen';

const words = text.setup.money;

export function MoneyStep({ draft, change, next, back }: StepProps) {
  const isToday = draft.firstDay === today();
  const title = isToday ? words.titleToday : words.title(day(draft.firstDay));
  return (
    <StepScreen
      step="money"
      back={back}
      title={title}
      body={isToday ? words.bodyToday : words.body}
      footer={
        <>
          <Button title={text.next} disabled={draft.money === null} onPress={next} />
          <Button title={words.zero} kind="link" onPress={() => next({ money: 0 })} />
        </>
      }
    >
      <AmountInput label={title} value={draft.money} onChange={(money) => change({ money })} />
    </StepScreen>
  );
}
