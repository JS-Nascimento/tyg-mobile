# tyg-mobile

## Variáveis de ambiente

Crie um arquivo `.env` (ou configure no projeto Expo) com:

```
EXPO_PUBLIC_API_BASE_URL=https://seu-backend.com
```

## Endpoints de autenticação (ajuste conforme backend)

- Login: `POST /api/auth/login` { email, senha }
- Refresh: `POST /api/auth/refresh` { refreshToken }
- Perfil: `GET /api/auth/me`
- Logout: `POST /api/auth/logout`

## Fluxo

- Splash mantém tela até restaurar sessão/refresh
- Login salva `refreshToken` (SecureStore) e mantém `accessToken` em memória
- Rotas autenticadas em `app/(app)`; públicas em `app/(auth)` 