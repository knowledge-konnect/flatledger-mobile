import { type Href, router } from 'expo-router';
import { canEdit } from '@/api/client';
import { ActionRow } from '@/components/ActionRow';
import { text } from '@/en';
import { BankIcon, BuildingsIcon, FileTextIcon, HandCoinsIcon, type Icon, ReceiptIcon } from '@/icons';

const words = text.quick;

type Link = { title: string; label: string; icon: Icon; href: Href };

const add: Link[] = [
  { ...words.payment, icon: HandCoinsIcon, href: '/payments?show=toPay' },
  { ...words.expense, icon: ReceiptIcon, href: '/expense/edit' },
];
const see: Link[] = [
  { ...words.flats, icon: BuildingsIcon, href: '/flats' },
  { ...words.report, icon: FileTextIcon, href: '/report' },
];
const income: Link = { ...words.income, icon: BankIcon, href: '/income' };

// The things done most often, one touch from Home
export function QuickActions() {
  return <ActionRow actions={(canEdit() ? [...add, ...see] : [...see, income]).map(({ href, ...action }) => ({ ...action, onPress: () => router.navigate(href) }))} />;
}
