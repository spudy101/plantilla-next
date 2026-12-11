import { getEnv } from './env';

/**
 * Selector de fuente de datos.
 *
 * Idea: la lógica de negocio nunca sabe de dónde vienen los datos. Cada feature
 * define una INTERFAZ (su repositorio) y dos implementaciones intercambiables:
 *
 *   - `http`: llama a la API real.
 *   - `mock`: devuelve un JSON del repo, con la MISMA forma que responde la API.
 *
 * Qué implementación se usa lo decide el entorno, no el código:
 *
 *   DATA_SOURCE=mock                 → todo mockeado (default: la plantilla corre sin backend)
 *   DATA_SOURCE=http                 → todo contra APIs reales
 *   DATA_SOURCE=mock + DATA_SOURCE_CATALOG=http → mezcla por feature
 *
 * Así se puede desarrollar y testear la UI antes de que exista el backend, y migrar
 * a la API real sin tocar páginas, componentes ni servicios.
 */

export type DataSource = 'mock' | 'http';

/** Features con fuente de datos conmutable (una entrada por carpeta de `features/`). */
export type DataFeature = 'auth' | 'profile' | 'catalog' | 'orders';

type DataSourceEnv = {
  DATA_SOURCE: DataSource;
  DATA_SOURCE_AUTH?: DataSource;
  DATA_SOURCE_PROFILE?: DataSource;
  DATA_SOURCE_CATALOG?: DataSource;
  DATA_SOURCE_ORDERS?: DataSource;
};

const OVERRIDE_KEYS = {
  auth: 'DATA_SOURCE_AUTH',
  profile: 'DATA_SOURCE_PROFILE',
  catalog: 'DATA_SOURCE_CATALOG',
  orders: 'DATA_SOURCE_ORDERS'
} as const satisfies Record<DataFeature, keyof DataSourceEnv>;

/** Pura y testeable: resuelve override por feature → global. */
export function resolveDataSource(feature: DataFeature, env: DataSourceEnv): DataSource {
  return env[OVERRIDE_KEYS[feature]] ?? env.DATA_SOURCE;
}

export const dataSourceFor = (feature: DataFeature): DataSource => resolveDataSource(feature, getEnv());

export const isMocked = (feature: DataFeature): boolean => dataSourceFor(feature) === 'mock';

/**
 * Elige la implementación de un repositorio según el entorno.
 *
 * Llamar SIEMPRE dentro de la función que necesita los datos (no en el módulo):
 * leer env al importar rompería el bundle del cliente y el build.
 */
export const selectAdapter = <T>(feature: DataFeature, adapters: Record<DataSource, T>): T => adapters[dataSourceFor(feature)];
