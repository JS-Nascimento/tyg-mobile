import { AuthUser, getMe, login as loginApi, logout as logoutApi } from '@/services/auth';
import { clearSession, getRefreshToken, setAccessToken, setRefreshToken } from '@/services/session';
import * as SplashScreen from 'expo-splash-screen';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface AuthContextValue {
	isLoading: boolean;
	isAuthenticated: boolean;
	user: AuthUser | null;
	signIn: (email: string, senha: string) => Promise<void>;
	signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [isLoading, setIsLoading] = useState(true);
	const [user, setUser] = useState<AuthUser | null>(null);

	const bootstrap = useCallback(async () => {
		try {
			const refreshToken = await getRefreshToken();
			if (!refreshToken) return;
			// Tática simples: tentar obter perfil; se 401, será tratado no http com refresh automático
			const me = await getMe();
			setUser(me);
		} catch {
			await clearSession();
		} finally {
			setIsLoading(false);
			try { await SplashScreen.hideAsync(); } catch {}
		}
	}, []);

	useEffect(() => {
		bootstrap();
	}, [bootstrap]);

	const signIn = useCallback(async (email: string, senha: string) => {
		setIsLoading(true);
		try {
			const { user, accessToken, refreshToken } = await loginApi(email, senha);
			await setAccessToken(accessToken);
			await setRefreshToken(refreshToken);
			setUser(user);
		} finally {
			setIsLoading(false);
		}
	}, []);

	const signOut = useCallback(async () => {
		setIsLoading(true);
		try {
			await logoutApi();
			setUser(null);
		} finally {
			setIsLoading(false);
		}
	}, []);

	const value = useMemo<AuthContextValue>(() => ({
		isLoading,
		isAuthenticated: !!user,
		user,
		signIn,
		signOut,
	}), [isLoading, user, signIn, signOut]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within AuthProvider');
	return ctx;
} 