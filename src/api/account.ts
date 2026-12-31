import { api, ApiError, apiWithToken, endSession, type Session, start } from '@/api/client';
import { text } from '@/en';

type Login = { email: string; password: string };
export type Signup = Login & { name: string; society: string; address: string };
export type Me = { id: string; name: string; email: string; phone: string };

// Email, or the username of a member without an email
export async function logIn({ email, password }: Login): Promise<Session> {
  try {
    return await start('/auth/login', { usernameOrEmail: email, password });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw new ApiError(text.login.wrong, 401);
    throw error;
  }
}

export async function signUp({ name, email, password, society, address }: Signup): Promise<Session> {
  try {
    return await start('/auth/register', { name, email, password, societyName: society, societyAddress: address });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) throw new ApiError(text.signup.emailUsed, 409);
    throw error;
  }
}

export const logOut = endSession;

export async function getMe(): Promise<Me> {
  const user = await api<{ publicId: string; name: string; email?: string; mobile?: string }>('/auth/user');
  return { id: user.publicId, name: user.name, email: user.email ?? '', phone: user.mobile ?? '' };
}

// The API changes only the phone number here
export const savePhone = (mobile: string) => api<void>('/auth/profile', { method: 'PATCH', body: { mobile } });

// Other phones and browsers must log in again. This phone stays logged in.
export const changePassword = ({ current, next }: { current: string; next: string }) =>
  apiWithToken<void>('/auth/change-password', { currentPassword: current, newPassword: next, confirmPassword: next });
