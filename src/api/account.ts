import { sampleChangePassword, sampleLogOut, sampleMe, sampleSavePhone, sampleSignUp } from '@/sample/people';

type Login = { email: string; password: string };
export type Signup = Login & { name: string; society: string; address: string };
export type Me = { id: string; name: string; email: string; phone: string };

// POST /auth/login. Sample only: accepts anything until the FlatLedger API is connected.
export const logIn = async (_details: Login): Promise<void> => {};

// POST /auth/register
export const signUp = async (details: Signup): Promise<void> => sampleSignUp(details);

// POST /auth/revoke
export const logOut = async (): Promise<void> => sampleLogOut();

// GET /auth/user
export const getMe = async (): Promise<Me> => sampleMe();

// PATCH /auth/profile. The API changes only the phone number here.
export const savePhone = async (phone: string): Promise<void> => sampleSavePhone(phone);

// POST /auth/change-password
export const changePassword = async (passwords: { current: string; next: string }): Promise<void> => sampleChangePassword(passwords);
