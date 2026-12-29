import { sampleBill, sampleSaveBill, sampleSaveSociety, sampleSociety } from '@/sample/society';

export type Society = { name: string; address: string; firstDay: string };
export type Bill = { amount: number; dueDay: number }; // dueDay is 1 to 28

// GET /societies/{id}. firstDay is onboardingDate: the API refuses payments and expenses before it.
export const getSociety = async (): Promise<Society> => sampleSociety();

// PUT /societies/{id}
export const saveSociety = async (society: Pick<Society, 'name' | 'address'>): Promise<void> => sampleSaveSociety(society);

// GET /societies/{id}/maintenance-config
export const getBill = async (): Promise<Bill> => sampleBill();

// PUT /societies/{id}/maintenance-config. Bills already made do not change.
export const saveBill = async (bill: Bill): Promise<void> => sampleSaveBill(bill);
