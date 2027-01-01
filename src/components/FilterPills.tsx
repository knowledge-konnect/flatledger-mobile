import { Chip } from '@/components/Chip';
import { SideRow } from '@/components/SideRow';

type Props<T extends string> = { options: { value: T; title: string }[]; value: T; onChange: (value: T) => void };

// Shows part of a list
export function FilterPills<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <SideRow accessibilityRole="radiogroup">
      {options.map((option) => (
        <Chip key={option.value} small title={option.title} on={option.value === value} onPress={() => onChange(option.value)} />
      ))}
    </SideRow>
  );
}
