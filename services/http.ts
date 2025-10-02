import { API_BASE_URL, AUTH_ENDPOINTS } from '@/constants/config';
import { clearSession, getAccessToken, getRefreshToken, setAccessToken, setRefreshToken } from '@/services/session';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpOptions {
	headers?: Record<string, string>;
	body?: unknown;
	signal?: AbortSignal;
}

async function buildHeaders(custom?: Record<string, string>): Promise<Headers> {
	const headers = new Headers({ 'Content-Type': 'application/json', ...(custom ?? {}) });
	const accessToken = await getAccessToken();
	if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
	return headers;
}

async function requestOnce<T>(path: string, method: HttpMethod, options?: HttpOptions): Promise<Response> {
	const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
	const headers = await buildHeaders(options?.headers);
	const body = options?.body !== undefined ? JSON.stringify(options.body) : undefined;
	return fetch(url, { method, headers, body, signal: options?.signal });
}

async function doRefresh(): Promise<void> {
	const refreshToken = await getRefreshToken();
	if (!refreshToken) throw new Error('No refresh token');
	const res = await fetch(`${API_BASE_URL}${AUTH_ENDPOINTS.refresh}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ refreshToken }),
	});
	if (!res.ok) throw new Error('Refresh failed');
	const data = (await res.json()) as { accessToken: string; refreshToken?: string };
	await setAccessToken(data.accessToken);
	if (data.refreshToken) await setRefreshToken(data.refreshToken);
}

export async function http<T>(path: string, method: HttpMethod, options?: HttpOptions): Promise<T> {
	let response = await requestOnce<T>(path, method, options);
	if (response.status === 401) {
		try {
			await doRefresh();
			response = await requestOnce<T>(path, method, options);
		} catch (e) {
			await clearSession();
			throw new Error('Sessão expirada');
		}
	}
	if (!response.ok) {
		let message = 'Erro na requisição';
		try {
			const data = await response.json();
			message = data?.message ?? message;
		} catch {}
		throw new Error(message);
	}
	return response.status !== 204 ? ((await response.json()) as T) : (undefined as T);
}

export const httpGet = <T>(path: string, options?: HttpOptions) => http<T>(path, 'GET', options);
export const httpPost = <T>(path: string, body?: unknown, options?: HttpOptions) => http<T>(path, 'POST', { ...(options ?? {}), body });
export const httpPut = <T>(path: string, body?: unknown, options?: HttpOptions) => http<T>(path, 'PUT', { ...(options ?? {}), body });
export const httpPatch = <T>(path: string, body?: unknown, options?: HttpOptions) => http<T>(path, 'PATCH', { ...(options ?? {}), body });
export const httpDelete = <T>(path: string, options?: HttpOptions) => http<T>(path, 'DELETE', options); 