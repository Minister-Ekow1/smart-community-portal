import { apiRequest } from './client';
import type { CurrentUser, UserRole } from './auth';

export type CreateUserPayload = {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
};

export const usersApi = {
    list: () => apiRequest<CurrentUser[]>('/users/'),
    create: (payload: CreateUserPayload) => apiRequest<CurrentUser>('/users/', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    }),
};
