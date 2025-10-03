import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

let accessTokenMemory: string | null = null;

async function useSecureStore(): Promise<boolean> {
	try {
		if (Platform.OS === 'web') return false;
		return await SecureStore.isAvailableAsync();
	} catch {
		return false;
	}
}

export async function getAccessToken(): Promise<string | null> {
	return accessTokenMemory;
}

export async function setAccessToken(token: string | null): Promise<void> {
	accessTokenMemory = token;
}

export async function getRefreshToken(): Promise<string | null> {
	if (await useSecureStore()) {
		try {
			return (await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)) ?? null;
		} catch {}
	}
	try {
		return (await AsyncStorage.getItem(REFRESH_TOKEN_KEY)) ?? null;
	} catch {
		return null;
	}
}

export async function setRefreshToken(token: string | null): Promise<void> {
	if (await useSecureStore()) {
		try {
			if (token) await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
			else await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
			return;
		} catch {}
	}
	try {
		if (token) await AsyncStorage.setItem(REFRESH_TOKEN_KEY, token);
		else await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
	} catch {}
}

export async function clearSession(): Promise<void> {
	accessTokenMemory = null;
	if (await useSecureStore()) {
		try { await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY); } catch {}
	} else {
		try { await AsyncStorage.removeItem(REFRESH_TOKEN_KEY); } catch {}
	}
} 