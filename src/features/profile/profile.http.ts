import 'server-only';
import { isApiError } from '@/lib/api/api-error';
import { apiFetch } from '@/lib/api/http';
import { parseResponse } from '@/lib/api/parse';
import { parseProfile } from './profile.dto';
import type { ProfileApi } from './profile.api';

const PROFILE_PATH = '/api/v1/persons/me';

export const profileHttpApi: ProfileApi = {
  /**
   * El perfil lo crea person-service al consumir el evento de registro (asíncrono):
   * justo después de registrarse puede no existir todavía → null en vez de error.
   */
  async getMine(token) {
    try {
      const payload = await apiFetch<unknown>(PROFILE_PATH, { token, cache: 'no-store' });
      return parseResponse(PROFILE_PATH, payload, parseProfile);
    } catch (error) {
      if (isApiError(error) && error.isNotFound) {
        return null;
      }
      throw error;
    }
  }
};
