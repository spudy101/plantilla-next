import { ApiError } from './api-error';

/**
 * Valida el cuerpo de una respuesta y traduce cualquier fallo de forma a un
 * ApiError 502. Así un cambio de contrato de la API se ve como "la API respondió
 * algo inesperado" y no como un `undefined` explotando dentro de un componente.
 */
export function parseResponse<T>(label: string, payload: unknown, parse: (payload: unknown) => T): T {
  try {
    return parse(payload);
  } catch (error) {
    throw new ApiError(502, `La respuesta de ${label} no tiene el formato esperado`, 'INVALID_RESPONSE_SHAPE', [], {
      cause: error
    });
  }
}
