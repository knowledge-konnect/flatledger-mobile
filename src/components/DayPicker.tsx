import { useState } from 'react';
import { Keyboard } from 'react-native';
import { getSociety } from '@/api/society';
import { Calendar } from '@/components/Calendar';
import { Choices } from '@/components/Choices';
import { Sheet } from '@/components/Sheet';
import { addDays, today } from '@/dates';
import { text } from '@/en';
import { day, fullDay } from '@/format';
import { useLoad } from '@/useLoad';

// Today, yesterday or an earlier day, but not before the society joined FlatLedger
export function DayPicker({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { data: society } = useLoad(getSociety);
  const [open, setOpen] = useState(false);
  const first = society?.firstDay ?? today();
  const yesterday = addDays(today(), -1);
  const quick = [today(), yesterday];
  const options = [
    { value: today(), title: text.todayOnly },
    ...(yesterday >= first ? [{ value: yesterday, title: text.yesterday }] : []),
    ...(first < yesterday ? [{ value: 'other', title: quick.includes(value) ? text.otherDay : value.slice(0, 4) === today().slice(0, 4) ? day(value) : fullDay(value) }] : []),
  ];
  return (
    <>
      <Choices
        label={label}
        options={options}
        value={quick.includes(value) ? value : 'other'}
        onChange={(chosen) => {
          Keyboard.dismiss();
          if (chosen === 'other') setOpen(true);
          else onChange(chosen);
        }}
      />
      <Sheet title={label} open={open} close={() => setOpen(false)}>
        <Calendar
          value={value}
          first={first}
          last={today()}
          onChange={(chosen) => {
            onChange(chosen);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}
