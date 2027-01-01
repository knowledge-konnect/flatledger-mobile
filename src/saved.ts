import AsyncStorage from '@react-native-async-storage/async-storage';

// What the last visit showed, and forms that are not finished. Read once when the app starts, so
// screens can use it at once. Deleted at log out.
const key = 'saved';
export const homeName = 'home2'; // change it when Home needs other data than the saved one has
let all: Record<string, unknown> = {};

const write = () => AsyncStorage.setItem(key, JSON.stringify(all)).catch(() => {});

export async function loadSaved() {
  try {
    all = JSON.parse((await AsyncStorage.getItem(key)) ?? '{}');
  } catch {
    all = {}; // the app also works without it
  }
}

export const getSaved = <T>(name: string) => all[name] as T | undefined;

export function save(name: string, value: unknown) {
  if (value === undefined) delete all[name];
  else all[name] = value;
  write();
}

export function clearSaved() {
  all = {};
  write();
}
