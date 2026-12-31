import { api } from '@/api/client';

export type Role = 'society_admin' | 'viewer';
export type Member = { id: string; name: string; email: string; phone: string; role: Role };

type ApiMember = { publicId: string; name: string; email?: string; mobile?: string; role?: string; isActive: boolean };

export async function getCommittee(): Promise<Member[]> {
  const { users } = await api<{ users: ApiMember[] }>('/users');
  return users
    .filter((user) => user.isActive)
    .map(({ publicId, name, email, mobile, role }) => ({ id: publicId, name, email: email ?? '', phone: (mobile ?? '').slice(-10), role: role === 'viewer' ? 'viewer' : 'society_admin' }));
}

// A new member gets this password from the admin, and must choose another one at the first login
export function saveMember({ id, name, email, phone, role }: Member, password: string) {
  const details = { name, email, mobile: phone, roleCode: role };
  return id ? api<void>(`/users/${id}`, { method: 'PUT', body: { publicId: id, ...details } }) : api<void>('/users', { method: 'POST', body: { ...details, password } });
}

export const removeMember = (id: string) => api<void>(`/users/${id}`, { method: 'DELETE' });
