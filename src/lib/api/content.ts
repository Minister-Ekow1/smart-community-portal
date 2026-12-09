import { apiRequest } from './client';

export type ContentType = 'projects' | 'events' | 'announcements';
export type ContentRecord = Record<string, string | number | boolean | null> & { id: number; title: string };

export const contentApi = {
    list: (type: ContentType) => apiRequest<ContentRecord[]>(`/${type}/`),
    create: (type: ContentType, payload: Record<string, unknown>) => apiRequest<ContentRecord>(`/${type}/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    }),
    update: (type: ContentType, id: number, payload: Record<string, unknown>) => apiRequest<ContentRecord>(`/${type}/${id}/`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    }),
    remove: (type: ContentType, id: number) => apiRequest<void>(`/${type}/${id}/`, { method: 'DELETE' }),
};
