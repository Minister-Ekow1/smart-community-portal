import { apiRequest } from './client';

export type UserRole = 'administrator' | 'staff' | 'viewer';

export type CurrentUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    department?: string | null;
};

export const authApi = {
    login: (email: string, password: string) => apiRequest<CurrentUser>('/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    }),
    logout: () => apiRequest<void>('/auth/logout/', { method: 'POST' }),
    me: () => apiRequest<CurrentUser>('/auth/me/'),
};
