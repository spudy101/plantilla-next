import { z } from 'zod';
import type { Profile } from './types';

/**
 * FRONTERA con person-service. Acá el DTO y el dominio casi coinciden (la API ya
 * responde en camelCase), pero la validación se mantiene igual: es el contrato, y
 * es lo que hace que el mock no pueda desalinearse del backend sin que alguien se entere.
 */

const profileDto = z.object({
  personId: z.string(),
  userId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  birthDate: z.string().nullish(),
  nationalId: z.string().nullish(),
  phone: z.string().nullish(),
  updatedAt: z.string().nullish()
});

export const parseProfile = (payload: unknown): Profile => {
  const dto = profileDto.parse(payload);
  return {
    personId: dto.personId,
    userId: dto.userId,
    firstName: dto.firstName,
    lastName: dto.lastName,
    birthDate: dto.birthDate ?? null,
    nationalId: dto.nationalId ?? null,
    phone: dto.phone ?? null,
    updatedAt: dto.updatedAt ?? null
  };
};

export const parseProfileList = (payload: unknown): Profile[] => z.array(profileDto).parse(payload).map(parseProfile);
