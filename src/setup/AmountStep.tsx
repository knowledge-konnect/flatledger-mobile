import { logOut } from '@/api/account';
import { AmountInput } from '@/components/AmountInput';
import { Button } from '@/components/Button';
import { Choices } from '@/components/Choices';
import { text } from '@/en';
import { openApp } from '@/openApp';
import { type StepProps, StepScreen } from '@/setup/StepScreen';

const words = text.setup.amount;
export const dueDays = [1, 5, 10, 15, 20, 25];

export function AmountStep({ draft, change, next, back }: StepProps) {
  return (
    <StepScreen
      step="amount"
      back={back}
      title={words.title}
      body={words.body}
      footer={
        <>
          <Button title={text.next} disabled={!draft.amount} onPress={next} />
          {!back && <Button title={text.more.logOut} kind="link" onPress={() => logOut().finally(() => openApp('/'))} />}
        </>
      }
    >
      <AmountInput label={words.label} value={draft.amount || null} onChange={(amount) => change({ amount: amount ?? 0 })} />
      <Choices label={words.dueDay} options={dueDays.map((day) => ({ value: day, title: text.nth(day) }))} value={draft.dueDay} onChange={(dueDay) => change({ dueDay })} />
    </StepScreen>
  );
}
