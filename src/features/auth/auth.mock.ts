import { ApiError } from '@/lib/api/api-error';
import { mockLatency } from '@/lib/mock';
import type { AuthApi } from './auth.api';
import usersJson from './mocks/users.json';
import type { TokenPair, User } from './types';

/**
 * Sesión simulada, para poder desarrollar y ver las vistas privadas sin backend.
 *
 * Emite tokens con FORMA de JWT (header.payload.firma) porque el resto de la app
 * ya los trata como tales: `session-cookies.ts` lee el `exp` para calcular la vida
 * de la cookie. Así el flujo completo —login, cookie httpOnly, refresh en proxy.ts,
 * logout— se ejercita igual que en producción.
 *
 * NO es seguridad: la firma es un texto fijo y nadie la verifica. Sirve solo con
 * DATA_SOURCE=mock, en desarrollo.
 */

const ACCESS_TTL_SECONDS = 15 * 60;
const REFRESH_TTL_SECONDS = 8 * 60 * 60;
const MOCK_SIGNATURE = 'firma-de-mentira';

type MockUser = User & { password: string };

const mockUsers = usersJson as MockUser[];

/** Proyecta solo los campos del dominio: la contraseña nunca sale del mock. */
const toUser = ({ userId, email, role, status, lastLoginAt, createdAt }: MockUser): User => ({
  userId,
  email,
  role,
  status,
  lastLoginAt,
  createdAt
});

type TokenKind = 'access' | 'refresh';
type MockClaims = { sub: string; email: string; kind: TokenKind; exp: number; iat: number };

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

function sign(user: MockUser, kind: TokenKind, ttlSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const claims: MockClaims = { sub: user.userId, email: user.email, kind, exp: now + ttlSeconds, iat: now };
  return [encode({ alg: 'none', typ: 'JWT' }), encode(claims), MOCK_SIGNATURE].join('.');
}

function readClaims(token: string, expectedKind: TokenKind): MockClaims {
  const payload = token.split('.')[1];
  let claims: MockClaims | null = null;
  try {
    claims = payload ? (JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as MockClaims) : null;
  } catch {
    claims = null;
  }
  if (!claims?.sub || claims.kind !== expectedKind) {
    throw new ApiError(401, 'Sesión inválida', 'INVALID_TOKEN');
  }
  if (claims.exp * 1000 <= Date.now()) {
    throw new ApiError(401, 'Tu sesión expiró. Vuelve a ingresar.', 'TOKEN_EXPIRED');
  }
  return claims;
}

const findById = (userId: string): MockUser => {
  const user = mockUsers.find(candidate => candidate.userId === userId);
  if (!user) {
    throw new ApiError(401, 'Sesión inválida', 'INVALID_TOKEN');
  }
  return user;
};

const issueTokens = (user: MockUser): TokenPair => ({
  tokenType: 'Bearer',
  accessToken: sign(user, 'access', ACCESS_TTL_SECONDS),
  refreshToken: sign(user, 'refresh', REFRESH_TTL_SECONDS),
  expiresIn: ACCESS_TTL_SECONDS,
  sessionId: `ses_mock_${user.userId}`,
  user: toUser(user)
});

export const authMockApi: AuthApi = {
  async login({ email, password }) {
    await mockLatency();
    const user = mockUsers.find(candidate => candidate.email === email && candidate.password === password);
    if (!user) {
      // Mismo mensaje para email inexistente y clave mala: no se filtra qué correos existen.
      throw new ApiError(401, 'Correo o contraseña incorrectos', 'INVALID_CREDENTIALS');
    }
    return issueTokens(user);
  },

  async register({ email, password }) {
    await mockLatency();
    if (mockUsers.some(candidate => candidate.email === email)) {
      throw new ApiError(409, 'Ese correo ya está registrado', 'EMAIL_TAKEN', [
        { field: 'email', message: 'Ese correo ya está registrado', hint: 'Prueba con otro' }
      ]);
    }
    // Queda en memoria del proceso (el JSON no se escribe): se pierde al reiniciar el server.
    // Nombre y apellido no viven en iam-service sino en el perfil (person-service).
    const created: MockUser = {
      userId: `usr_${email.split('@')[0]}`,
      email,
      password,
      role: { code: 'CLIENT', name: 'Cliente' },
      status: 'ACTIVE',
      lastLoginAt: null,
      createdAt: new Date().toISOString()
    };
    mockUsers.push(created);
    return toUser(created);
  },

  async refresh(refreshToken) {
    await mockLatency();
    return issueTokens(findById(readClaims(refreshToken, 'refresh').sub));
  },

  async logout() {
    await mockLatency();
    return null;
  },

  async me(token) {
    await mockLatency();
    return toUser(findById(readClaims(token, 'access').sub));
  }
};

/** Credenciales que se muestran en la pantalla de login cuando la fuente es mock. */
export const MOCK_CREDENTIALS = mockUsers
  .filter(user => user.password)
  .map(({ email, password, role }) => ({ email, password, role: role?.name ?? 'Usuario' }));
