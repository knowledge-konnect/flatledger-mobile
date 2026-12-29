import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Setup } from '@/api/setup';

export type NumberStyle = '101' | '1A' | '1';

// What the user has typed so far. Kept on the phone until setup is finished.
export type Draft = {
  step: number;
  editing: boolean; // came from the check screen, so go back there
  amount: number;
  dueDay: number;
  floors: number;
  perFloor: number;
  ground: boolean;
  style: NumberStyle;
  removed: string[];
  extra: string[];
  money: number | null; // null until answered, because empty does not mean zero
  dues: Record<string, number>;
};

export const newDraft: Draft = {
  step: 1,
  editing: false,
  amount: 0,
  dueDay: 5,
  floors: 3,
  perFloor: 4,
  ground: false,
  style: '101',
  removed: [],
  extra: [],
  money: null,
  dues: {},
};

const key = 'setup';
export const saveDraft = (draft: Draft) => AsyncStorage.setItem(key, JSON.stringify(draft));
export const clearDraft = () => AsyncStorage.removeItem(key);
export async function loadDraft(): Promise<Draft | null> {
  const saved = await AsyncStorage.getItem(key);
  return saved ? JSON.parse(saved) : null;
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
  const made = allFloors(draft).flatMap((row) => row.flats);
  return [...made.filter((flat) => !draft.removed.includes(flat)), ...draft.extra];
}

export function toSetup(draft: Draft): Setup {
  const flats = flatNumbers(draft);
  return {
    monthlyAmount: draft.amount,
    dueDay: draft.dueDay,
    flats,
    moneyToday: draft.money ?? 0,
    oldDues: flats.filter((flat) => draft.dues[flat]).map((flat) => ({ flat, amount: draft.dues[flat] })),
  };
}
