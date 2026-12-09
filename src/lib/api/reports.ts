import { apiBaseUrl, ApiError, apiRequest } from './client';

export type ReportKind = 'waste' | 'complaint' | 'suggestion' | 'emergency';

export type ReportPayload = {
    kind: ReportKind;
    name: string;
    email?: string;
    phone?: string;
    location: string;
    description: string;
    priority?: string;
};

export type SubmittedReport = { reference?: string; created_at?: string };

export type ReportPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ReportStatus = 'pending' | 'assigned' | 'in_progress' | 'escalated' | 'resolved' | 'closed';

export type AdminReport = {
    id: string;
    reference: string;
    title: string;
    kind: ReportKind;
    location: string;
    ward?: string | null;
    priority: ReportPriority;
    status: ReportStatus;
    assigned_team?: string | null;
    created_at: string;
    updated_at: string;
};

export type PaginatedReports = {
    count: number;
    results: AdminReport[];
};

export type ReportFilters = {
    search?: string;
    status?: string;
    priority?: string;
    kind?: string;
    ward?: string;
    ordering?: string;
    page?: number;
};

export type ReportActivity = {
    id: string;
    action: string;
    description: string;
    created_at: string;
    user_name?: string | null;
};

export type ReportDetail = AdminReport & {
    description: string;
    reporter_name: string;
    reporter_email?: string;
    reporter_phone?: string;
    assigned_department?: string | null;
    assigned_staff?: string | null;
    resolved_at?: string | null;
    activities: ReportActivity[];
};

export async function submitReport(payload: ReportPayload): Promise<SubmittedReport> {
    if (!apiBaseUrl) {
        const existing = JSON.parse(localStorage.getItem('communityReports') ?? '[]');
        const report = { ...payload, id: crypto.randomUUID(), reference: `SC-${Date.now().toString().slice(-6)}`, createdAt: new Date().toISOString() };
        localStorage.setItem('communityReports', JSON.stringify([...existing, report]));
        return { reference: report.reference, created_at: report.createdAt };
    }
    return apiRequest<SubmittedReport>('/reports/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export async function getReports(filters: ReportFilters = {}): Promise<PaginatedReports> {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') query.set(key, String(value));
    });
    const response = await apiRequest<PaginatedReports | AdminReport[]>(`/reports/${query.size ? `?${query}` : ''}`);
    return Array.isArray(response) ? { count: response.length, results: response } : response;
}

export const reportApi = {
    get: (id: string) => apiRequest<ReportDetail>(`/reports/${id}/`),
    assign: (id: string, assignment: { department?: string; team?: string; staff?: string }) => apiRequest<ReportDetail>(`/reports/${id}/assign/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(assignment),
    }),
    updateStatus: (id: string, status: ReportStatus, note?: string) => apiRequest<ReportDetail>(`/reports/${id}/status/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, note }),
    }),
    escalate: (id: string, note?: string) => apiRequest<ReportDetail>(`/reports/${id}/escalate/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note }),
    }),
    resolve: (id: string, note?: string) => apiRequest<ReportDetail>(`/reports/${id}/resolve/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note }),
    }),
};

export { ApiError };
