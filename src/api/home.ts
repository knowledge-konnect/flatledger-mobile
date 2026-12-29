import { sampleHome } from '@/sample/society';

export type Home = {
  society: string;
  month: string; // 2027-01
  billed: number;
  received: number;
  flats: number;
  flatsPaid: number;
  due: number;
  dueDay: number;
  withoutPhone: string[]; // flats that cannot get a reminder yet
  moneyLeft: number;
  spent: number;
  expenses: number;
  otherIncome: number;
};

// GET /dashboard, with dueDay from maintenance-config and withoutPhone from GET /flats
export const getHome = async (): Promise<Home> => sampleHome();
