import { type ComponentProps, useEffect, useRef, useState } from 'react';
import { Text } from '@/components/Text';
import { rupees } from '@/format';
import { isStill } from '@/motion';

// An amount that counts up or down when it changes
export function Rupees({ amount, ...props }: { amount: number } & ComponentProps<typeof Text>) {
  const [shown, setShown] = useState(amount);
  const last = useRef(amount);

  useEffect(() => {
    const from = last.current;
    last.current = amount;
    if (from === amount || isStill()) return setShown(amount);
    const started = Date.now();
    let frame = 0;
    const step = () => {
      const part = Math.min(1, (Date.now() - started) / 700);
      setShown(Math.round(from + (amount - from) * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  return (
    <Text accessibilityLabel={rupees(amount)} {...props}>
      {rupees(shown)}
    </Text>
  );
}
