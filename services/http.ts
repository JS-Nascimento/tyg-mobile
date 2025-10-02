import { API_BASE_URL } from '@/constants/config';
import { refreshSession } from '@/services/auth';
import { clearSession, getAccessToken, getRefreshToken, setAccessToken } from '@/services/session';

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

export async function http<T>(path: string, method: HttpMethod, options?: HttpOptions): Promise<T> {
	let response = await requestOnce<T>(path, method, options);
	if (response.status === 401) {
		const refreshToken = await getRefreshToken();
		if (!refreshToken) {
			await clearSession();
			throw new Error('Sessão expirada');
		}
		try {
			const newTokens = await refreshSession(refreshToken);
			await setAccessToken(newTokens.accessToken);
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