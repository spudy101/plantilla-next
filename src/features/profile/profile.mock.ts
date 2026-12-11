import 'server-only';
import { getCurrentUser } from '@/features/auth/session';
import { mockLatency } from '@/lib/mock';
import profilesJson from './mocks/profiles.json';
import { parseProfileList } from './profile.dto';
import type { ProfileApi } from './profile.api';

/**
 * El token que recibe se ignora a propósito: en modo mock la identidad se resuelve
 * con la sesión simulada (`getCurrentUser`), que es la que emitió ese token.
 * Para un usuario recién registrado no hay perfil → null, igual que el backend real
 * mientras person-service procesa el evento de registro.
 */
export const profileMockApi: ProfileApi = {
  async getMine() {
    await mockLatency();
    const user = await getCurrentUser();
    if (!user) {
      return null;
    }
    return parseProfileList(profilesJson).find(profile => profile.userId === user.userId) ?? null;
  }
};
