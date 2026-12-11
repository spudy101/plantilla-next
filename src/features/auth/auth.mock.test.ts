import { describe, expect, it } from 'vitest';
import { isApiError } from '@/lib/api/api-error';
import { authMockApi, MOCK_CREDENTIALS } from './auth.mock';
import { buildSessionCookies, decodeJwtExp, SESSION_COOKIES } from './session-cookies';

// La sesión simulada tiene que comportarse como la real: si no, las vistas privadas
// se desarrollan contra un flujo que no existe en producción.

const credentials = { email: 'demo@plantilla.cl', password: 'Demo1234!' };

describe('login mockeado', () => {
  it('emite un par de tokens con forma de JWT legible por session-cookies', async () => {
    const tokens = await authMockApi.login(credentials);

    expect(tokens.tokenType).toBe('Bearer');
    expect(tokens.accessToken.split('.')).toHaveLength(3);
    expect(decodeJwtExp(tokens.refreshToken)).toBeGreaterThan(Date.now() / 1000);

    const [access, refresh] = buildSessionCookies(tokens);
    expect(access?.name).toBe(SESSION_COOKIES.access);
    expect(access?.options.httpOnly).toBe(true);
    expect(refresh?.options.maxAge).toBeGreaterThan(0);
  });

  it('rechaza credenciales inválidas con 401 y sin revelar si el correo existe', async () => {
    const error = await authMockApi.login({ ...credentials, password: 'mala' }).catch((e: unknown) => e);
    const otro = await authMockApi.login({ email: 'nadie@plantilla.cl', password: 'mala' }).catch((e: unknown) => e);

    expect(isApiError(error) && error.status).toBe(401);
    expect(isApiError(error) && isApiError(otro) && error.message).toBe(isApiError(otro) ? otro.message : '');
  });

  it('`me` resuelve el usuario del access token y nunca expone la contraseña', async () => {
    const { accessToken } = await authMockApi.login(credentials);
    const user = await authMockApi.me(accessToken);

    expect(user).toMatchObject({ userId: 'usr_demo', email: credentials.email, status: 'ACTIVE' });
    expect(user).not.toHaveProperty('password');
  });

  it('no acepta un refresh token donde se espera un access token', async () => {
    const { refreshToken } = await authMockApi.login(credentials);
    await expect(authMockApi.me(refreshToken)).rejects.toMatchObject({ status: 401 });
  });

  it('refresh rota el par de tokens del mismo usuario', async () => {
    const first = await authMockApi.login(credentials);
    const rotated = await authMockApi.refresh(first.refreshToken);

    expect(await authMockApi.me(rotated.accessToken)).toMatchObject({ userId: 'usr_demo' });
  });

  it('expone las credenciales de prueba para la pantalla de login', () => {
    expect(MOCK_CREDENTIALS).toEqual(expect.arrayContaining([expect.objectContaining({ email: credentials.email })]));
  });
});
