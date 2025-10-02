import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

let accessTokenMemory: string | null = null;

export async function getAccessToken(): Promise<string | null> {
	return accessTokenMemory;
}

export async function setAccessToken(token: string | null): Promise<void> {
	accessTokenMemory = token;
}

export async function getRefreshToken(): Promise<string | null> {
	return (await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)) ?? null;
}

export async function setRefreshToken(token: string | null): Promise<void> {
	if (token) await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
	else await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

export async function clearSession(): Promise<void> {
	accessTokenMemory = null;
	await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
} 