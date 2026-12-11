import { z } from 'zod';

// Variables de entorno del SERVIDOR validadas al primer uso (fail-fast con mensaje claro).
// Lazy a propósito: `next build` no debe exigir API_URL para compilar páginas estáticas.
//
// No usa el paquete `server-only` porque proxy.ts (que no corre como server component)
// también la necesita; en su lugar, falla explícito si se ejecuta en el navegador.

/** De dónde salen los datos: `mock` (JSON del repo) o `http` (API real). Ver lib/data-source.ts. */
const dataSource = z.enum(['mock', 'http']);

const envSchema = z.object({
  // Fuente de datos global + overrides por feature (DATA_SOURCE_CATALOG=http, etc.).
  DATA_SOURCE: dataSource.default('mock'),
  DATA_SOURCE_AUTH: dataSource.optional(),
  DATA_SOURCE_PROFILE: dataSource.optional(),
  DATA_SOURCE_CATALOG: dataSource.optional(),
  DATA_SOURCE_ORDERS: dataSource.optional(),

  /** Latencia artificial de los mocks (ms): deja ver loadings y Suspense en desarrollo. */
  MOCK_LATENCY_MS: z.coerce.number().int().min(0).max(5_000).default(0),

  // API privada (api-gateway de plantilla-microservicio). Opcional: en modo mock no hace falta.
  API_URL: z.url({ message: 'API_URL debe ser una URL válida (p.ej. http://localhost:4000)' }).optional(),

  // API pública de ejemplo para el catálogo (ISR). Trae default para que la plantilla corra sin .env.
  CATALOG_API_URL: z.url({ message: 'CATALOG_API_URL debe ser una URL válida' }).default('https://dummyjson.com'),

  NODE_ENV: z.enum(['development', 'test', 'production']).default('development')
});

type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

/** Una variable definida como cadena vacía (ENV= en Docker/CI) cuenta como ausente. */
const read = (value: string | undefined): string | undefined => (value && value.trim() !== '' ? value.trim() : undefined);

export function getEnv(): Env {
  if (typeof window !== 'undefined') {
    throw new Error('getEnv() solo puede usarse en el servidor');
  }
  if (!cached) {
    const parsed = envSchema.safeParse({
      DATA_SOURCE: read(process.env.DATA_SOURCE),
      DATA_SOURCE_AUTH: read(process.env.DATA_SOURCE_AUTH),
      DATA_SOURCE_PROFILE: read(process.env.DATA_SOURCE_PROFILE),
      DATA_SOURCE_CATALOG: read(process.env.DATA_SOURCE_CATALOG),
      DATA_SOURCE_ORDERS: read(process.env.DATA_SOURCE_ORDERS),
      MOCK_LATENCY_MS: read(process.env.MOCK_LATENCY_MS),
      API_URL: read(process.env.API_URL),
      CATALOG_API_URL: read(process.env.CATALOG_API_URL),
      NODE_ENV: read(process.env.NODE_ENV)
    });
    if (!parsed.success) {
      throw new Error(`Configuración inválida: ${parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    }
    cached = parsed.data;
  }
  return cached;
}

/** URL base de la API privada. Error claro si se pidió modo `http` sin configurarla. */
export function requireApiUrl(): string {
  const { API_URL } = getEnv();
  if (!API_URL) {
    throw new Error('Falta API_URL: es obligatoria cuando la fuente de datos es "http" (o usa DATA_SOURCE=mock)');
  }
  return API_URL;
}
