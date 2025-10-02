import { AUTH_ENDPOINTS } from '@/constants/config';
import { httpGet, httpPost } from '@/services/http';
import { clearSession, setAccessToken, setRefreshToken } from '@/services/session';

export interface AuthUser {
	id: string;
	clienteId: string;
	nome: string;
	email: string;
	scopes?: string[];
}

export interface LoginResponse {
	accessToken: string;
	refreshToken: string;
	user: AuthUser;
	tokenType?: string; // ex.: Bearer
	expires_in?: number;
}

export interface RefreshResponse {
	accessToken: string;
	refreshToken?: string;
	expires_in?: number;
}

export async function login(email: string, senha: string): Promise<LoginResponse> {
	const data = await httpPost<LoginResponse>(AUTH_ENDPOINTS.login, { email, senha });
	await setAccessToken(data.accessToken);
	await setRefreshToken(data.refreshToken);
	return data;
}

export async function refreshSession(refreshToken: string): Promise<RefreshResponse> {
	const data = await httpPost<RefreshResponse>(AUTH_ENDPOINTS.refresh, { refreshToken });
	await setAccessToken(data.accessToken);
	if (data.refreshToken) await setRefreshToken(data.refreshToken);
	return data;
}

export async function getMe(): Promise<AuthUser> {
	return httpGet<AuthUser>(AUTH_ENDPOINTS.me);
}

export async function logout(): Promise<void> {
	try {
		await httpPost<void>(AUTH_ENDPOINTS.logout, {});
	} catch {}
	await clearSession();
} 