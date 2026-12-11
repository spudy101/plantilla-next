import { selectAdapter } from '@/lib/data-source';
import { profileHttpApi } from './profile.http';
import { profileMockApi } from './profile.mock';
import type { Profile } from './types';

/** CONTRATO de perfil (person-service). */
export type ProfileApi = {
  getMine(token: string): Promise<Profile | null>;
};

const pick = () => selectAdapter<ProfileApi>('profile', { http: profileHttpApi, mock: profileMockApi });

export const profileApi: ProfileApi = {
  getMine: token => pick().getMine(token)
};
