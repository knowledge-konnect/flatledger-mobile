import { sampleCommittee, sampleRemoveMember, sampleSaveMember } from '@/sample/people';

export type Role = 'society_admin' | 'viewer';
export type Member = { id: string; name: string; email: string; phone: string; role: Role };

// GET /users
export const getCommittee = async (): Promise<Member[]> => sampleCommittee();

// POST /users with a password for a new member, PUT /users/{id} for an old one
export const saveMember = async (member: Member, password: string): Promise<void> => sampleSaveMember(member, password);

// DELETE /users/{id}. The API refuses to delete the only admin.
export const removeMember = async (id: string): Promise<void> => sampleRemoveMember(id);
