import type { Me, Signup } from '@/api/account';
import type { Member } from '@/api/committee';
import { nameSociety, resetSociety } from '@/sample/society';

// Stands in for the FlatLedger API. Delete this folder when the API is connected.
const demo = (): Member[] => [
  { id: '1', name: 'Srinivas', email: 'srinivas@example.com', phone: '0000000301', role: 'society_admin' },
  { id: '2', name: 'Lakshmi', email: 'lakshmi@example.com', phone: '0000000104', role: 'viewer' },
];

let people = demo(); // the first one is me

export function sampleSignUp({ name, email, society, address }: Signup) {
  people = [{ id: '1', name, email, phone: '', role: 'society_admin' }];
  nameSociety(society, address);
}

export function sampleLogOut() {
  people = demo();
  resetSociety();
}

export function sampleMe(): Me {
  const { id, name, email, phone } = people[0];
  return { id, name, email, phone };
}

export function sampleSavePhone(phone: string) {
  people = people.map((one, i) => (i ? one : { ...one, phone }));
}

export function sampleChangePassword(_passwords: { current: string; next: string }) {}

export const sampleCommittee = () => people;

export function sampleSaveMember(member: Member, _password: string) {
  people = member.id ? people.map((old) => (old.id === member.id ? member : old)) : [...people, { ...member, id: `new-${Date.now()}` }];
}

export function sampleRemoveMember(id: string) {
  if (!people.some((one) => one.id !== id && one.role === 'society_admin')) throw new Error('Only admin');
  people = people.filter((one) => one.id !== id);
}
