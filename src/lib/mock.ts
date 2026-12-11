import { getEnv } from './env';

/**
 * Latencia artificial para las implementaciones mock: con MOCK_LATENCY_MS > 0 se
 * ven los `loading.tsx`, los Suspense y los estados de carga como en producción.
 */
export async function mockLatency(): Promise<void> {
  const ms = getEnv().MOCK_LATENCY_MS;
  if (ms > 0) {
    await new Promise(resolve => setTimeout(resolve, ms));
  }
}
