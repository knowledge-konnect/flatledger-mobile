import AsyncStorage from '@react-native-async-storage/async-storage';
import { society } from '@/api/client';
import { getSavedSetup, type Setup } from '@/api/setup';
import { today } from '@/dates';

export type NumberStyle = '101' | '1A' | '1';

export type StepName = 'amount' | 'flats' | 'start' | 'money' | 'dues' | 'check';
export const steps: StepName[] = ['amount', 'flats', 'start', 'money', 'dues', 'check'];

// What the user has typed so far. Kept on the phone until setup is finished.
export type Draft = {
  step: StepName;
  editing: boolean; // came from the check screen, so go back there
  amount: number;
  dueDay: number;
  floors: number;
  perFloor: number;
  ground: boolean;
  style: NumberStyle;
  removed: string[];
  extra: string[];
  saved: string[]; // already in the API, so they cannot be changed here
  firstDay: string; // accounts are kept from this day
  money: number | null; // null until answered, because empty does not mean zero
  dues: Record<string, number>;
};

export const firstOfMonth = () => `${today().slice(0, 7)}-01`;

export const newDraft = (): Draft => ({
  step: 'amount',
  editing: false,
  amount: 0,
  dueDay: 5,
  floors: 3,
  perFloor: 4,
  ground: false,
  style: '101',
  removed: [],
  extra: [],
  saved: [],
  firstDay: firstOfMonth(),
  money: null,
  dues: {},
});

const key = () => `setup-${society()}`;
export const saveDraft = (draft: Draft) => AsyncStorage.setItem(key(), JSON.stringify(draft));
export const clearDraft = () => AsyncStorage.removeItem(key());

// What was typed on this phone, with what the API already has
export async function loadDraft(): Promise<Draft> {
  const { flats, ...bill } = await getSavedSetup();
  const typed = await AsyncStorage.getItem(key());
  const draft: Draft = typed ? JSON.parse(typed) : { ...newDraft(), ...(bill.amount && bill) };
  const fresh = { ...draft, saved: flats, extra: draft.extra.filter((flat) => !flats.includes(flat)) };
  if (draft.firstDay >= firstOfMonth()) return fresh;
  // Started last month, so the day, the money and the dues are different now
  const step = steps.indexOf(draft.step) > steps.indexOf('start') ? 'start' : draft.step;
  return { ...fresh, step, editing: false, firstDay: firstOfMonth(), money: null, dues: {} };
}

export type Floor = { floor: number; flats: string[] }; // floor 0 is the ground floor

export function allFloors({ floors, perFloor, ground, style }: Draft): Floor[] {
  const first = ground ? 0 : 1;
  return Array.from({ length: floors + (ground ? 1 : 0) }, (_, row) => {
    const floor = first + row;
    const flats = Array.from({ length: perFloor }, (_, i) => {
      if (style === '1') return String(row * perFloor + i + 1);
      if (style === '1A') return (floor || 'G') + String.fromCharCode(65 + i);
      return floor ? String(floor * 100 + i + 1) : `G${i + 1}`;
    });
    return { floor, flats };
  });
}

export function flatNumbers(draft: Draft) {
  const made = draft.saved.length ? draft.saved : allFloors(draft).flatMap((row) => row.flats).filter((flat) => !draft.removed.includes(flat));
  return [...new Set([...made, ...draft.extra])];
}

export function toSetup(draft: Draft): Setup {
  const flats = flatNumbers(draft);
  return {
    monthlyAmount: draft.amount,
    dueDay: draft.dueDay,
    flats,
    firstDay: draft.firstDay,
    money: draft.money ?? 0,
    oldDues: flats.filter((flat) => draft.dues[flat]).map((flat) => ({ flat, amount: draft.dues[flat] })),
  };
}
