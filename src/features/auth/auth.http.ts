import { apiFetch } from '@/lib/api/http';
import type { AuthApi } from './auth.api';

/** Implementación real: iam-service a través del api-gateway. */
export const authHttpApi: AuthApi = {
  login: input => apiFetch('/api/v1/auth/login', { method: 'POST', body: input }),

  register: ({ firstName, lastName, email, password }) =>
    apiFetch('/api/v1/auth/register', { method: 'POST', body: { firstName, lastName, email, password } }),

  refresh: refreshToken => apiFetch('/api/v1/auth/refresh', { method: 'POST', body: { refreshToken } }),

  logout: token => apiFetch('/api/v1/auth/logout', { method: 'POST', token }),

  me: token => apiFetch('/api/v1/auth/me', { token })
};
