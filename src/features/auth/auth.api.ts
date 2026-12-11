import { selectAdapter } from '@/lib/data-source';
import { authHttpApi } from './auth.http';
import { authMockApi } from './auth.mock';
import type { LoginInput, RegisterInput } from './schemas';
import type { TokenPair, User } from './types';

/**
 * CONTRATO de autenticación (iam-service). Lo consumen las server actions,
 * `session.ts` y proxy.ts; ninguno sabe si detrás hay una API o un mock.
 */
export type AuthApi = {
  login(input: LoginInput): Promise<TokenPair>;
  register(input: RegisterInput): Promise<User>;
  refresh(refreshToken: string): Promise<TokenPair>;
  logout(token: string): Promise<null>;
  me(token: string): Promise<User>;
};

const pick = () => selectAdapter<AuthApi>('auth', { http: authHttpApi, mock: authMockApi });

export const authApi: AuthApi = {
  login: input => pick().login(input),
  register: input => pick().register(input),
  refresh: refreshToken => pick().refresh(refreshToken),
  logout: token => pick().logout(token),
  me: token => pick().me(token)
};
