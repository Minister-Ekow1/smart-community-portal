const configuredApiUrl = import.meta.env.VITE_API_URL as string | undefined;

export const apiBaseUrl = configuredApiUrl?.replace(/\/$/, '') ?? '';
let csrfToken: string | undefined;

export class ApiError extends Error {
    constructor(message: string, public readonly status: number) {
        super(message);
        this.name = 'ApiError';
    }
}

async function getCsrfToken(): Promise<string> {
    if (csrfToken) return csrfToken;
    if (!apiBaseUrl) throw new ApiError('The municipal service is not connected.', 503);
    const response = await fetch(`${apiBaseUrl}/auth/csrf/`, { credentials: 'include', headers: { Accept: 'application/json' } });
    const body = await response.json().catch(() => undefined) as { csrfToken?: string } | undefined;
    if (!response.ok || !body?.csrfToken) throw new ApiError('Unable to establish a secure session.', response.status);
    csrfToken = body.csrfToken;
    return csrfToken;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!apiBaseUrl) throw new ApiError('The municipal service is not connected.', 503);
    const method = (init.method ?? 'GET').toUpperCase();
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        headers.set('X-CSRFToken', await getCsrfToken());
    }

    const response = await fetch(`${apiBaseUrl}${path}`, {
        ...init,
        credentials: 'include',
        headers,
    });
    const body = response.status === 204 ? undefined : await response.json().catch(() => undefined);

    if (!response.ok) {
        const message = body && typeof body === 'object' && 'detail' in body
            ? String(body.detail)
            : 'We could not complete that request.';
        throw new ApiError(message, response.status);
    }
    return body as T;
}
