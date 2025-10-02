export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8080';

export const AUTH_ENDPOINTS = {
	login: '/api/auth/login',
	refresh: '/api/auth/refresh', // confirmar no Swagger, manter configurável caso mude
	me: '/api/auth/me', // confirmar no Swagger
	logout: '/api/auth/logout', // confirmar no Swagger
}; 